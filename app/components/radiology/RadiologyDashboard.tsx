"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import {
  Activity,
  Calendar,
  Clock3,
  Search,
  Filter,
  ScanLine,
  Eye,
} from "lucide-react";

import {
  getRadiologyOrders,
  getRadiologyStudyTypes,
  getRadiologyImages,
} from "@/app/lib/api";

import type {
  RadiologyImage,
  RadiologyOrder,
  RadiologyReportStatus,
  RadiologyStudyType,
} from "@/app/types/radiology-api";

import RadiologyReportEditor from "@/app/encounters/[id]/components/RadiologyReportEditor";

/* ==========================================================
   TYPES
========================================================== */

type StudyStatus =
  | "Pending"
  | "In Progress"
  | "Completed"
  | "Reported"
  | "Verified"
  | "Cancelled";

type Modality =
  | "X-Ray"
  | "CT"
  | "MRI"
  | "Ultrasound"
  | "Mammography"
  | "ECG"
  | "Fluoroscopy"
  | "Echo"
  | "Other";

interface ImagingStudy {
  id: number;
  encounterId: number | null;
  dicomStudyInstanceUid: string | null;
  accessionNumber: string;
  patientName: string;
  modality: Modality;
  examination: string;
  requestingDepartment: string;
  radiologist: string;
  createdAt: string;
  scheduledDate: string | null;
  performedDate: string | null;
  scheduledTime: string;
  status: StudyStatus;
  reportStatus: RadiologyReportStatus | null;
  priority: "Routine" | "Urgent" | "STAT";
}
/* ==========================================================
   MODALITY OPTIONS
========================================================== */

const MODALITIES: Modality[] = [
  "X-Ray",
  "CT",
  "MRI",
  "Ultrasound",
  "Mammography",
  "ECG",
  "Fluoroscopy",
  "Echo",
  "Other",
];

/* ==========================================================
   DATE HELPERS
========================================================== */

function formatStudyDate(study: ImagingStudy): string {
  const date =
    study.performedDate ??
    study.scheduledDate ??
    study.createdAt;

  if (!date) {
    return "Date unavailable";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-KE", {
    timeZone: "Africa/Nairobi",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isStudyToday(study: ImagingStudy): boolean {
  // Today's dashboard queue is based on requests created today.
  const date = study.createdAt;

  if (!date) {
    return false;
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return false;
  }

  const studyDate = parsedDate.toLocaleDateString("en-CA", {
    timeZone: "Africa/Nairobi",
  });

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Nairobi",
  });

  return studyDate === today;
}

/* ==========================================================
   API DATA GUARDS AND MODALITY MAPPER
========================================================== */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asList(value: unknown): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }

  if (isRecord(value) && Array.isArray(value.results)) {
    return value.results;
  }

  return [];
}

function isRadiologyStudyType(value: unknown): value is RadiologyStudyType {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.name === "string" &&
    typeof value.modality === "string"
  );
}

function isRadiologyOrder(value: unknown): value is RadiologyOrder {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.study_type === "number" &&
    typeof value.status === "string"
  );
}

function isRadiologyImage(value: unknown): value is RadiologyImage {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.order === "number" &&
    typeof value.image === "string"
  );
}

function mapModality(
  modality: string | undefined,
  studyName: string | undefined
): Modality {
  const value = (modality ?? "").trim().toLowerCase();
  const examination = (studyName ?? "").trim().toLowerCase();

  if (value.includes("fluoro")) return "Fluoroscopy";
  if (value === "echo" || value.includes("echocardi")) return "Echo";
  if (value.includes("mamm")) return "Mammography";
  if (value.includes("ultrasound") || value.includes("sonography")) {
    return "Ultrasound";
  }
  if (value === "ct" || value.includes("computed tomography")) return "CT";
  if (value === "mri" || value.includes("magnetic resonance")) return "MRI";
  if (value.includes("ecg") || value.includes("electrocardiogram")) return "ECG";
  if (value.includes("x-ray") || value.includes("xray") || value === "radiography") {
    return "X-Ray";
  }

  // Preserve ECG visibility if its study type has not yet been configured.
  if (examination.includes("ecg") || examination.includes("electrocardiogram")) {
    return "ECG";
  }

  // IOPA is a dental X-ray examination, not a separate modality.
  if (examination.includes("iopa")) {
    return "X-Ray";
  }

  return "Other";
}

/* ==========================================================
   STATUS MAPPER
========================================================== */

function mapStatus(status: string | undefined): StudyStatus {
  switch (status) {
    case "In Progress":
      return "In Progress";

    case "Completed":
      return "Completed";

    case "Reported":
      return "Reported";

    case "Verified":
      return "Verified";

    case "Cancelled":
      return "Cancelled";

    case "Ordered":
    case "Scheduled":
    default:
      return "Pending";
  }
}

/* ==========================================================
   COMPONENT
========================================================== */

function formatTime(dateString: string): string {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Not scheduled";
  }

  return date.toLocaleTimeString("en-KE", {
    timeZone: "Africa/Nairobi",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RadiologyDashboard() {
  const router = useRouter();
  /* ========================================================
     SEARCH / FILTER
  ======================================================== */

  const [search, setSearch] = useState("");

  const [modalityFilter, setModalityFilter] =
    useState<Modality | "All">("All");

  /* ========================================================
     STUDIES
  ======================================================== */

  const [studies, setStudies] =
    useState<ImagingStudy[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /* ========================================================
     REPORTING
  ======================================================== */

  const [showReporting, setShowReporting] =
    useState(false);

  const [selectedReportStudyId, setSelectedReportStudyId] =
    useState<number | null>(null);

  /* ========================================================
     IMAGE VIEWER
  ======================================================== */

  const [showImageViewer, setShowImageViewer] =
    useState(false);

  const [selectedImageStudy, setSelectedImageStudy] =
    useState<ImagingStudy | null>(null);

  const [radiologyImages, setRadiologyImages] =
    useState<RadiologyImage[]>([]);

  const [loadingImages, setLoadingImages] =
    useState(false);

  const [imageViewerMessage, setImageViewerMessage] =
    useState("");

  /* ========================================================
     LOAD STUDIES
  ======================================================== */

  const loadStudies = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [ordersData, studyTypesData] = await Promise.all([
        getRadiologyOrders(),
        getRadiologyStudyTypes(),
      ]);

      const studyTypes = asList(studyTypesData)
        .filter(isRadiologyStudyType);

      const studyTypesById = new Map<number, RadiologyStudyType>(
        studyTypes.map((studyType) => [studyType.id, studyType])
      );

      const orders = asList(ordersData)
        .filter(isRadiologyOrder);

      const mappedStudies: ImagingStudy[] = orders.map((order) => {
        const studyType = studyTypesById.get(order.study_type);
        const report = order.report ?? null;

        return {
          id: order.id,
          encounterId: order.encounter ?? null,
          dicomStudyInstanceUid: order.dicom_study_instance_uid ?? null,
          accessionNumber: `RAD-${String(order.id).padStart(6, "0")}`,
          patientName: order.patient_name ?? "Unknown Patient",
          modality: mapModality(studyType?.modality, order.study_name ?? studyType?.name),
          examination: order.study_name ?? studyType?.name ?? "Radiology Examination",
          requestingDepartment: "Not recorded",
          radiologist: report?.radiologist_name ?? "Not assigned",
          createdAt: order.created_at ?? "",
          scheduledDate: order.scheduled_date ?? null,
          performedDate: order.performed_date ?? null,
          scheduledTime: order.scheduled_date
            ? formatTime(order.scheduled_date)
            : "Not scheduled",
          status: mapStatus(order.status),
          reportStatus: report?.status ?? null,
          priority:
            order.priority === "Urgent" || order.priority === "STAT"
              ? order.priority
              : "Routine",
        };
      });

      setStudies(mappedStudies);
    } catch (err) {
      console.error(
        "Failed to load radiology dashboard:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load radiology dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  /* ========================================================
     INITIAL LOAD
  ======================================================== */

  useEffect(() => {
    void Promise.resolve().then(() => loadStudies());
  }, [loadStudies]);

  /* ========================================================
     OPEN REPORT
  ======================================================== */

  function openReport(study: ImagingStudy) {
    if (
      study.status !== "Completed" &&
      study.status !== "Reported"
    ) {
      alert(
        "Reporting is available only after the examination is completed."
      );

      return;
    }

    setSelectedReportStudyId(study.id);
    setShowReporting(true);
  }

  /* ========================================================
     OPEN STUDY
  ======================================================== */

  function openStudy(study: ImagingStudy) {
    if (!study.encounterId) {
      alert(
        "This radiology order is not linked to an encounter."
      );

      return;
    }

    router.push(`/encounters/${study.encounterId}`);
  }

  /* ========================================================
     VIEW IMAGES
  ======================================================== */

  async function handleViewImages(
    study: ImagingStudy
  ) {
    console.log(
      "VIEW IMAGES STUDY:",
      JSON.stringify(study, null, 2)
    );
    // ========================================================
    // DICOM / OHIF VIEWER
    // ========================================================
    if (study.dicomStudyInstanceUid) {
      const ohifUrl =
        `http://localhost:8042/ohif/viewer?StudyInstanceUIDs=${encodeURIComponent(
          study.dicomStudyInstanceUid
        )}`;

      window.open(
        ohifUrl,
        "_blank",
        "noopener,noreferrer"
      );

      return;
    }

    // ========================================================
    // LEGACY HMIS IMAGE VIEWER FALLBACK
    // ========================================================
    try {
      setSelectedImageStudy(study);
      setLoadingImages(true);
      setImageViewerMessage("");
      setRadiologyImages([]);
      setShowImageViewer(true);

      const images =
        await getRadiologyImages(study.id);

      setRadiologyImages(
        asList(images).filter(isRadiologyImage)
      );
    } catch (err) {
      console.error(
        "Failed to load radiology images:",
        err
      );

      setRadiologyImages([]);

      setImageViewerMessage(
        err instanceof Error
          ? err.message
          : "Failed to load radiology images."
      );
    } finally {
      setLoadingImages(false);
    }
  }
  /* ========================================================
     CLOSE IMAGE VIEWER
  ======================================================== */

  function closeImageViewer() {
    setShowImageViewer(false);
    setSelectedImageStudy(null);
    setRadiologyImages([]);
    setImageViewerMessage("");
  }

  /* ========================================================
     FILTERED STUDIES
  ======================================================== */

  const filteredStudies = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return studies.filter((study) => {
      const matchesSearch =
        normalizedSearch === "" ||
        study.patientName
          .toLowerCase()
          .includes(normalizedSearch) ||
        study.accessionNumber
          .toLowerCase()
          .includes(normalizedSearch) ||
        study.examination
          .toLowerCase()
          .includes(normalizedSearch) ||
        study.requestingDepartment
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesModality =
        modalityFilter === "All" ||
        study.modality === modalityFilter;

      return (
        matchesSearch &&
        matchesModality
      );
    });
  }, [
    studies,
    search,
    modalityFilter,
  ]);

  /* ========================================================
     TODAY'S STUDIES
  ======================================================== */

  const todayStudies = useMemo(() => {
    return filteredStudies.filter(
      isStudyToday
    );
  }, [filteredStudies]);

  /* ========================================================
     DASHBOARD STATISTICS
  ======================================================== */

  const statistics = useMemo(() => {
    const today = studies.filter(
      isStudyToday
    );

    return {
      totalStudies: today.length,

      pending: today.filter(
        (study) =>
          study.status === "Pending"
      ).length,

      inProgress: today.filter(
        (study) =>
          study.status === "In Progress"
      ).length,

      completed: today.filter(
        (study) =>
          study.status === "Completed" ||
          study.status === "Reported" ||
          study.status === "Verified"
      ).length,
    };
  }, [studies]);

  /* ========================================================
     RECENT COMPLETED STUDIES
  ======================================================== */

  const completedStudies = useMemo(() => {
    return studies
      .filter(
        (study) =>
          study.status === "Completed" ||
          study.status === "Reported" ||
          study.status === "Verified"
      )
      .slice(0, 10);
  }, [studies]);

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <div className="space-y-8">

      {/* ====================================================
          HEADER
      ==================================================== */}

      <div className="rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-600 p-8 text-white shadow-xl">

        <div className="flex items-center justify-between">

          <div className="flex items-center gap-5">

            <div className="rounded-2xl bg-white/20 p-4">
              <ScanLine size={42} />
            </div>

            <div>

              <h1 className="text-3xl font-bold">
                Radiology Information System
              </h1>

              <p className="mt-2 text-blue-100">
                Enterprise Radiology Dashboard
              </p>

            </div>

          </div>

          <div className="hidden items-center gap-3 rounded-2xl bg-white/10 px-5 py-3 lg:flex">

            <Activity size={22} />

            <span className="font-semibold">
              RIS Active
            </span>

          </div>

        </div>

      </div>

      {/* ====================================================
          TOOLBAR
      ==================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="grid gap-6 lg:grid-cols-3">

          {/* SEARCH */}

          <div className="lg:col-span-2">

            <label className="mb-2 block text-sm font-medium">
              Search Patient / Accession
            </label>

            <div className="flex items-center rounded-xl border px-3">

              <Search
                size={18}
                className="text-slate-400"
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Patient name, accession number, examination..."
                className="w-full border-none bg-transparent p-3 outline-none"
              />

            </div>

          </div>

          {/* MODALITY FILTER */}

          <div>

            <label className="mb-2 block text-sm font-medium">
              Imaging Modality
            </label>

            <div className="flex items-center rounded-xl border px-3">

              <Filter
                size={18}
                className="text-slate-400"
              />

              <select
                value={modalityFilter}
                onChange={(event) =>
                  setModalityFilter(
                    event.target.value as
                      | Modality
                      | "All"
                  )
                }
                className="w-full border-none bg-transparent p-3 outline-none"
              >

                <option value="All">
                  All Modalities
                </option>

                <option value="X-Ray">
                  X-Ray
                </option>

                <option value="CT">
                  CT Scan
                </option>

                <option value="MRI">
                  MRI
                </option>

                <option value="Ultrasound">
                  Ultrasound
                </option>

                <option value="Mammography">
                  Mammography
                </option>

                <option value="ECG">
                  ECG
                </option>

                <option value="Fluoroscopy">
                  Fluoroscopy
                </option>

                <option value="Echo">
                  Echo
                </option>

                <option value="Other">
                  Other
                </option>

              </select>

            </div>

          </div>

        </div>

      </div>

      {/* ====================================================
          ERROR
      ==================================================== */}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">

          <p className="font-semibold text-red-700">
            Unable to load radiology data
          </p>

          <p className="mt-1 text-sm text-red-600">
            {error}
          </p>

          <button
            type="button"
            onClick={loadStudies}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Retry
          </button>

        </div>
      )}

      {/* ====================================================
          KPI DASHBOARD
      ==================================================== */}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <KPICard
          title="Today's Studies"
          value={statistics.totalStudies.toString()}
          color="bg-blue-600"
          icon={<ScanLine size={30} />}
        />

        <KPICard
          title="Pending"
          value={statistics.pending.toString()}
          color="bg-yellow-500"
          icon={<Clock3 size={30} />}
        />

        <KPICard
          title="In Progress"
          value={statistics.inProgress.toString()}
          color="bg-indigo-600"
          icon={<Activity size={30} />}
        />

        <KPICard
          title="Completed"
          value={statistics.completed.toString()}
          color="bg-green-600"
          icon={<Calendar size={30} />}
        />

      </div>

      {/* ====================================================
          LOADING
      ==================================================== */}

      {loading && (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">

          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-blue-600" />

          <p className="font-semibold text-slate-700">
            Loading radiology data...
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Retrieving recorded imaging studies.
          </p>

        </div>
      )}

      {/* ====================================================
          MODALITY WORKLOAD
      ==================================================== */}

      <div className="space-y-6">

        <div>

          <h2 className="text-2xl font-bold text-slate-800">
            Imaging Modality Workload
          </h2>

          <p className="mt-1 text-slate-500">
            Modality cards show all recorded studies. Dashboard KPIs and the imaging queue show requests recorded today.
            IOPA and other dental examinations are listed under X-Ray.
          </p>

        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

          {MODALITIES.map((modality) => {

            const modalityStudies =
              studies.filter(
                (study) =>
                  study.modality === modality
              );

            const queue =
              modalityStudies.filter(
                (study) =>
                  study.status === "Pending"
              ).length;

            const completed =
              modalityStudies.filter(
                (study) =>
                  study.status === "Completed" ||
                  study.status === "Reported" ||
                  study.status === "Verified"
              ).length;

            return (
              <ModalityCard
                key={modality}
                modality={
                  modality === "CT"
                    ? "CT Scan"
                    : modality
                }
                studies={
                  modalityStudies.length
                }
                queue={queue}
                completed={completed}
                tat="Not available"
                utilization={null}
                status={
                  modalityStudies.length > 0
                    ? "Data available"
                    : "No studies"
                }
              />
            );
          })}

        </div>

      </div>

      {/* ====================================================
          DAILY IMAGING PERFORMANCE
      ==================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>

            <h2 className="text-xl font-bold">
              Daily Imaging Performance
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Operational summary based on currently recorded
              radiology data.
            </p>

          </div>

          <div className="w-fit rounded-xl bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
            RIS Online
          </div>

        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

          {/* TURNAROUND */}

          <PerformanceCard
            title="Average Turnaround"
            value="Not available"
            description="Examination completion timestamps are not yet recorded consistently."
          />

          {/* PENDING REPORTS */}

          <PerformanceCard
            title="Pending Reports"
            value="Not available"
            description="Report workflow tracking is not yet fully configured."
          />

          {/* CRITICAL CASES */}

          <PerformanceCard
            title="Critical Cases"
            value="Not tracked"
            description="Critical-case classification is not currently recorded by the RIS."
          />

          {/* EQUIPMENT */}

          <PerformanceCard
            title="Equipment Availability"
            value="Not available"
            description="Equipment monitoring is not yet integrated with the RIS."
          />

        </div>

      </div>

      {/* ====================================================
          TODAY'S IMAGING QUEUE
      ==================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 p-6">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>

              <h2 className="text-xl font-bold">
                Today&apos;s Imaging Queue
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Imaging requests recorded for today.
              </p>

            </div>

            <button
              type="button"
              onClick={loadStudies}
              disabled={loading}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Refreshing..."
                : "Refresh Queue"}
            </button>

          </div>

        </div>

        <div className="overflow-x-auto">

          {todayStudies.length === 0 ? (

            <div className="p-10 text-center">

              <ScanLine
                size={48}
                className="mx-auto mb-4 text-slate-300"
              />

              <h3 className="text-lg font-semibold text-slate-700">
                No imaging studies recorded for today
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try refreshing the queue or check the Imaging
                Orders and Worklist views.
              </p>

            </div>

          ) : (

            <table className="min-w-full">

              <thead className="bg-slate-100">

                <tr>

                  <th className="px-5 py-4 text-left text-sm font-semibold">
                    Accession
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold">
                    Patient
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold">
                    Examination
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold">
                    Modality
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold">
                    Priority
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold">
                    Assigned Radiologist
                  </th>

                  <th className="px-5 py-4 text-center text-sm font-semibold">
                    Status
                  </th>

                  <th className="px-5 py-4 text-center text-sm font-semibold">
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody>

                {todayStudies.map((study) => (

                  <tr
                    key={study.id}
                    className="border-b transition hover:bg-slate-50"
                  >

                    {/* ACCESSION */}

                    <td className="px-5 py-5">

                      <div>

                        <p className="font-semibold">
                          {study.accessionNumber}
                        </p>

                        <p className="text-xs text-slate-500">
                          {formatStudyDate(study)}
                        </p>

                      </div>

                    </td>

                    {/* PATIENT */}

                    <td className="px-5 py-5">

                      <div>

                        <p className="font-medium">
                          {study.patientName}
                        </p>

                        <p className="text-xs text-slate-500">
                          {study.requestingDepartment}
                        </p>

                      </div>

                    </td>

                    {/* EXAMINATION */}

                    <td className="px-5 py-5">
                      {study.examination}
                    </td>

                    {/* MODALITY */}

                    <td className="px-5 py-5">

                      <span className="rounded-lg bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                        {study.modality === "CT"
                          ? "CT Scan"
                          : study.modality}
                      </span>

                    </td>

                    {/* PRIORITY */}

                    <td className="px-5 py-5">

                      <PriorityBadge
                        priority={study.priority}
                      />

                    </td>

                    {/* RADIOLOGIST */}

                    <td className="px-5 py-5">
                      {study.radiologist}
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-5 text-center">

                      <StatusBadge
                        status={study.status}
                      />

                    </td>

                    {/* ACTIONS */}

                    <td className="px-5 py-5">

                      <div className="flex flex-col gap-2">

                        <button
                          type="button"
                          onClick={() =>
                            openStudy(study)
                          }
                          className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                          Open Study
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            console.log(
                              "BUTTON STUDY BEFORE VIEW IMAGES:",
                              JSON.stringify(study, null, 2)
                            );

                            handleViewImages(study);
                          }}
                          className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100"
                        >
                          View Images
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            openReport(study)
                          }
                          disabled={
                            study.status !== "Completed" &&
                            study.status !== "Reported"
                          }
                          className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Report
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          )}

        </div>

      </div>

      {/* ====================================================
          LIVE QUEUE SUMMARY
      ==================================================== */}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <QueueSummaryCard
          title="Waiting for Scan"
          value={
            todayStudies.filter(
              (study) =>
                study.status === "Pending"
            ).length
          }
          description="Based on today's recorded imaging queue."
        />

        <QueueSummaryCard
          title="Awaiting Report"
          value={
            todayStudies.filter(
              (study) =>
                study.status === "Completed" &&
                (study.reportStatus === null || study.reportStatus === "Draft")
            ).length
          }
          description="Completed examinations without a final report."
        />

        <QueueSummaryCard
          title="Awaiting Verification"
          value={
            todayStudies.filter(
              (study) =>
                study.reportStatus === "Final"
            ).length
          }
          description="Final reports awaiting verification."
        />

        <QueueSummaryCard
          title="Average Waiting Time"
          value="Not available"
          description="Queue waiting timestamps are not currently recorded."
        />

      </div>

      {/* ====================================================
          RECENT COMPLETED EXAMINATIONS
      ==================================================== */}

      <div className="grid gap-6 xl:grid-cols-3">

        <div className="xl:col-span-2 rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <h2 className="text-xl font-bold">
              Recent Completed Examinations
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Recently completed and reported imaging studies
              available for clinician review.
            </p>

          </div>

          <div className="divide-y">

            {completedStudies.length === 0 ? (

              <div className="p-8 text-center">

                <p className="font-semibold text-slate-700">
                  No completed examinations recorded
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Completed and reported examinations will
                  appear here.
                </p>

              </div>

            ) : (

              completedStudies.map((study) => (

                <div
                  key={study.id}
                  className="flex flex-col gap-6 p-6 lg:flex-row lg:items-center lg:justify-between"
                >

                  <div>

                    <div className="flex items-center gap-3">

                      <span className="rounded-lg bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                        {study.modality === "CT"
                          ? "CT Scan"
                          : study.modality}
                      </span>

                      <span className="text-xs text-slate-500">
                        {study.accessionNumber}
                      </span>

                    </div>

                    <h3 className="mt-3 font-semibold">
                      {study.patientName}
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                      {study.examination}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">

                      Reported by{" "}

                      <span className="font-medium">
                        {study.radiologist}
                      </span>

                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatStudyDate(study)}
                    </p>

                  </div>

                  <div className="flex flex-col items-start gap-3 lg:items-end">

                    <StatusBadge
                      status={study.status}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        openReport(study)
                      }
                      disabled={
                        study.status !== "Completed" &&
                        study.status !== "Reported"
                      }
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Open Report
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleViewImages(study)
                      }
                      className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100"
                    >
                      View Images
                    </button>

                  </div>

                </div>

              ))

            )}

          </div>

        </div>

      </div>

      {/* ====================================================
          REPORT EDITOR
      ==================================================== */}

      {showReporting &&
        selectedReportStudyId !== null && (

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-4 flex items-center justify-between">

              <div>

                <h2 className="text-xl font-bold text-slate-800">
                  Radiology Report
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Review and update the selected radiology report.
                </p>

              </div>

              <button
                type="button"
                onClick={() => {
                  setShowReporting(false);
                  setSelectedReportStudyId(null);
                }}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100"
              >
                Close Report
              </button>

            </div>

            <RadiologyReportEditor
              orderId={selectedReportStudyId}
            />

          </div>

        )}

      {/* ====================================================
          IMAGE VIEWER
      ==================================================== */}

      {showImageViewer &&
        selectedImageStudy && (

          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-6">

            <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">

              {/* HEADER */}

              <div className="flex items-start justify-between border-b border-slate-200 p-6">

                <div className="flex items-center gap-3">

                  <div className="rounded-2xl bg-blue-100 p-3">

                    <Eye
                      size={24}
                      className="text-blue-700"
                    />

                  </div>

                  <div>

                    <h2 className="text-xl font-bold text-slate-900">
                      Radiology Images
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {selectedImageStudy.patientName}
                      {" • "}
                      {selectedImageStudy.examination}
                    </p>

                  </div>

                </div>

                <button
                  type="button"
                  onClick={closeImageViewer}
                  className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                  aria-label="Close image viewer"
                >
                  <span className="text-2xl leading-none">
                    ×
                  </span>
                </button>

              </div>

              {/* STUDY DETAILS */}

              <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">

                <div className="grid gap-3 sm:grid-cols-3">

                  <div>

                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Patient
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {selectedImageStudy.patientName}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Examination
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {selectedImageStudy.examination}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Accession
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {selectedImageStudy.accessionNumber}
                    </p>

                  </div>

                </div>

              </div>

              {/* IMAGE CONTENT */}

              <div className="min-h-0 flex-1 overflow-y-auto bg-slate-100 p-6">

                {/* LOADING */}

                {loadingImages ? (

                  <div className="flex min-h-[300px] items-center justify-center">

                    <div className="text-center">

                      <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-blue-600" />

                      <p className="font-semibold text-slate-700">
                        Loading radiology images...
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Retrieving images for this examination.
                      </p>

                    </div>

                  </div>

                ) : imageViewerMessage ? (

                  /* ERROR */

                  <div className="flex min-h-[300px] items-center justify-center">

                    <div className="max-w-lg rounded-2xl border border-red-200 bg-red-50 p-6 text-center">

                      <p className="font-semibold text-red-700">
                        Unable to load images
                      </p>

                      <p className="mt-2 text-sm text-red-600">
                        {imageViewerMessage}
                      </p>

                    </div>

                  </div>

                ) : radiologyImages.length === 0 ? (

                  /* EMPTY */

                  <div className="flex min-h-[300px] items-center justify-center">

                    <div className="text-center">

                      <Eye
                        size={48}
                        className="mx-auto mb-4 text-slate-300"
                      />

                      <h3 className="text-lg font-semibold text-slate-700">
                        No Images Available
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">
                        No images have been uploaded for this
                        examination yet.
                      </p>

                    </div>

                  </div>

                ) : (

                  /* IMAGES */

                  <div className="grid gap-6 md:grid-cols-2">

                    {radiologyImages.map(
                      (image) => {

                        const configuredApiUrl =
                          process.env
                            .NEXT_PUBLIC_API_URL ??
                          "http://localhost:8000";

                        const apiBase =
                          configuredApiUrl
                            .replace(
                              /\/api\/v1\/?$/,
                              ""
                            )
                            .replace(
                              /\/$/,
                              ""
                            );

                        const imagePath =
                          image.image ?? "";

                        const imageUrl =
                          imagePath.startsWith(
                            "http://"
                          ) ||
                          imagePath.startsWith(
                            "https://"
                          )
                            ? imagePath
                            : imagePath.startsWith(
                                "/media/"
                              )
                              ? `${apiBase}${imagePath}`
                              : `${apiBase}/media/${
                                  imagePath.startsWith(
                                    "/"
                                  )
                                    ? imagePath.slice(1)
                                    : imagePath
                                }`;

                        return (

                          <div
                            key={image.id}
                            className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
                          >

                            <div className="bg-slate-950 p-4">

                              <img
                                src={imageUrl}
                                alt={
                                  image.description ||
                                  `Radiology image ${image.id}`
                                }
                                className="mx-auto max-h-[600px] w-full object-contain"
                              />

                            </div>

                            <div className="p-4">

                              <p className="font-semibold text-slate-900">
                                {image.description ||
                                  "Radiology Image"}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">

                                Uploaded{" "}

                                {image.uploaded_at
                                  ? new Date(
                                      image.uploaded_at
                                    ).toLocaleString(
                                      "en-KE",
                                      {
                                        timeZone:
                                          "Africa/Nairobi",
                                      }
                                    )
                                  : "Date unavailable"}

                              </p>

                            </div>

                          </div>

                        );
                      }
                    )}

                  </div>

                )}

              </div>

            </div>

          </div>

        )}

      {/* ====================================================
          RADIOLOGIST ACTIVITY
      ==================================================== */}

      <div className="grid gap-6 xl:grid-cols-2">

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <h2 className="text-xl font-bold">
              Radiologist Activity Feed
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Radiology activity based on currently recorded
              imaging studies.
            </p>

          </div>

          <div className="divide-y">

            {filteredStudies.length === 0 ? (

              <div className="p-8 text-center">

                <p className="font-semibold text-slate-700">
                  No radiology activity recorded
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Recorded imaging studies will appear here.
                </p>

              </div>

            ) : (

              filteredStudies.map((study) => (

                <div
                  key={`activity-${study.id}`}
                  className="flex items-start justify-between gap-4 p-5"
                >

                  <div>

                    <h3 className="font-semibold">
                      {study.radiologist}
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                      {study.examination}
                    </p>

                    <p className="text-xs text-slate-500">
                      {study.patientName}
                    </p>

                  </div>

                  <div className="text-right">

                    <StatusBadge
                      status={study.status}
                    />

                    <p className="mt-2 text-xs text-slate-500">
                      Scheduled: {study.scheduledTime}
                    </p>

                  </div>

                </div>

              ))

            )}

          </div>

        </div>

        {/* ==================================================
            DEPARTMENT ANNOUNCEMENTS
        ================================================== */}

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <h2 className="text-xl font-bold">
              Department Announcements
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Operational updates affecting imaging services.
            </p>

          </div>

          <div className="p-6">

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">

              <p className="text-lg font-semibold text-slate-700">
                No live announcements configured
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Department announcements are not currently
                connected to a live hospital communication or
                notification system.
              </p>

            </div>

          </div>

        </div>

      </div>

      {/* ====================================================
          ENTERPRISE QUICK ACTIONS
      ==================================================== */}

      <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6">

        <h2 className="mb-2 text-xl font-bold text-blue-800">
          Radiology Operations
        </h2>

        <p className="mb-6 text-sm text-blue-700">
          Available radiology actions are provided through
          the Worklist, Imaging Orders, and Reporting workflows.
        </p>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-xl border border-blue-200 bg-white p-5">

            <p className="font-semibold text-slate-800">
              Imaging Orders
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Create and manage imaging orders from the Imaging
              Orders workflow.
            </p>

          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">

            <p className="font-semibold text-slate-800">
              Image Viewer
            </p>

            <p className="mt-2 text-sm text-slate-500">
              View uploaded radiology images from the Worklist
              and completed examination records.
            </p>

          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">

            <p className="font-semibold text-slate-800">
              Reporting
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Create, update, and verify radiology reports for
              completed studies.
            </p>

          </div>

          <div className="rounded-xl border border-blue-200 bg-white p-5">

            <p className="font-semibold text-slate-800">
              PACS / DICOM
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Orthanc DICOM, DICOMweb, and OHIF image viewing
              are operational in the current environment.
            </p>

          </div>

        </div>

      </div>

      {/* ====================================================
          RIS OPERATIONAL SUMMARY
      ==================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">

          <div>

            <h2 className="text-xl font-bold">
              Operational Summary
            </h2>

            <p className="mt-2 max-w-3xl text-sm text-slate-500">
              Radiology operations are based on the HMIS
              radiology workflow and currently recorded orders,
              reports, uploaded images, and the configured
              Orthanc DICOM/DICOMweb imaging environment.
              OHIF image viewing is operational. External PACS
              connectivity and production DICOM security
              hardening remain deployment considerations.
            </p>

          </div>

          <div className="grid gap-4 sm:grid-cols-3">

            {/* RIS */}
            <div className="rounded-xl bg-blue-100 p-4 text-center">

              <p className="text-sm text-blue-700">
                RIS
              </p>

              <p className="mt-2 text-lg font-bold text-blue-800">
                Active
              </p>

            </div>

            {/* PACS / ORTHANC */}
            <button
              type="button"
              onClick={() =>
                window.open(
                  "http://localhost:8042/ohif/",
                  "_blank",
                  "noopener,noreferrer"
                )
              }
              className="rounded-xl bg-blue-100 p-4 text-center transition hover:bg-blue-200 hover:shadow-md"
            >

              <p className="text-sm text-blue-700">
                PACS
              </p>

              <p className="mt-2 text-lg font-bold text-blue-800">
                Orthanc Active
              </p>

              <p className="mt-1 text-xs text-blue-600">
                Open DICOM Viewer
              </p>

            </button>

            {/* DICOM / DICOMWEB */}
            <button
              type="button"
              onClick={() =>
                window.open(
                  "http://localhost:8042/dicom-web/studies",
                  "_blank",
                  "noopener,noreferrer"
                )
              }
              className="rounded-xl bg-blue-100 p-4 text-center transition hover:bg-blue-200 hover:shadow-md"
            >

              <p className="text-sm text-blue-700">
                DICOM
              </p>

              <p className="mt-2 text-lg font-bold text-blue-800">
                DICOMweb Active
              </p>

              <p className="mt-1 text-xs text-blue-600">
                Open DICOMweb
              </p>

            </button>

          </div>

        </div>

      </div>

    </div>
  );
}

/* ==========================================================
   PERFORMANCE CARD
========================================================== */

interface PerformanceCardProps {
  title: string;
  value: string;
  description: string;
}

function PerformanceCard({
  title,
  value,
  description,
}: PerformanceCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 p-5">

      <p className="text-sm text-slate-500">
        {title}
      </p>

      <h3 className="mt-3 text-3xl font-bold">
        {value}
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        {description}
      </p>

    </div>
  );
}

/* ==========================================================
   QUEUE SUMMARY CARD
========================================================== */

interface QueueSummaryCardProps {
  title: string;
  value: number | string;
  description: string;
}

function QueueSummaryCard({
  title,
  value,
  description,
}: QueueSummaryCardProps) {
  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">

      <h3 className="text-sm text-slate-500">
        {title}
      </h3>

      <p className="mt-3 text-3xl font-bold">
        {value}
      </p>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>

    </div>
  );
}

/* ==========================================================
   STATUS BADGE
========================================================== */

interface StatusBadgeProps {
  status: StudyStatus;
}

function StatusBadge({
  status,
}: StatusBadgeProps) {
  const styles: Record<
    StudyStatus,
    string
  > = {
    Pending:
      "bg-yellow-100 text-yellow-700 border-yellow-200",

    "In Progress":
      "bg-blue-100 text-blue-700 border-blue-200",

    Completed:
      "bg-green-100 text-green-700 border-green-200",

    Reported:
      "bg-emerald-100 text-emerald-700 border-emerald-200",

    Verified:
      "bg-indigo-100 text-indigo-700 border-indigo-200",

    Cancelled:
      "bg-slate-100 text-slate-700 border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

/* ==========================================================
   PRIORITY BADGE
========================================================== */

interface PriorityBadgeProps {
  priority: ImagingStudy["priority"];
}

function PriorityBadge({
  priority,
}: PriorityBadgeProps) {
  const styles: Record<
    ImagingStudy["priority"],
    string
  > = {
    Routine:
      "bg-slate-100 text-slate-700 border-slate-200",

    Urgent:
      "bg-amber-100 text-amber-700 border-amber-200",

    STAT:
      "bg-red-100 text-red-700 border-red-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}

/* ==========================================================
   KPI CARD
========================================================== */

interface KPICardProps {
  title: string;
  value: string;
  color: string;
  icon: ReactNode;
}

function KPICard({
  title,
  value,
  color,
  icon,
}: KPICardProps) {
  return (
    <div
      className={`${color} rounded-3xl p-6 text-white shadow-lg transition-transform duration-200 hover:-translate-y-1`}
    >

      <div className="flex items-center justify-between">

        <div>

          <p className="text-sm font-medium opacity-90">
            {title}
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            {value}
          </h2>

        </div>

        <div className="rounded-2xl bg-white/20 p-4">
          {icon}
        </div>

      </div>

    </div>
  );
}

/* ==========================================================
   MODALITY CARD
========================================================== */

interface ModalityCardProps {
  modality: string;
  studies: number;
  queue: number;
  completed: number;
  tat: string;
  utilization: number | null;
  status: string;
}

function ModalityCard({
  modality,
  studies,
  queue,
  completed,
  tat,
  utilization,
  status,
}: ModalityCardProps) {
  const statusClass =
    studies > 0
      ? "bg-green-100 text-green-700"
      : "bg-slate-100 text-slate-600";

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-lg">

      <div className="flex items-center justify-between">

        <h3 className="text-lg font-bold">
          {modality}
        </h3>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass}`}
        >
          {status}
        </span>

      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">

        <div>

          <p className="text-xs uppercase tracking-wide text-slate-500">
            Studies
          </p>

          <p className="mt-1 text-2xl font-bold">
            {studies}
          </p>

        </div>

        <div>

          <p className="text-xs uppercase tracking-wide text-slate-500">
            Queue
          </p>

          <p className="mt-1 text-2xl font-bold">
            {queue}
          </p>

        </div>

        <div>

          <p className="text-xs uppercase tracking-wide text-slate-500">
            Completed
          </p>

          <p className="mt-1 text-2xl font-bold text-green-600">
            {completed}
          </p>

        </div>

        <div>

          <p className="text-xs uppercase tracking-wide text-slate-500">
            Avg. TAT
          </p>

          <p className="mt-1 text-2xl font-bold">
            {tat}
          </p>

        </div>

      </div>

      <div className="mt-6">

        <div className="mb-2 flex items-center justify-between text-sm">

          <span className="text-slate-600">
            Utilization
          </span>

          <span className="font-semibold">
            {utilization === null
              ? "Not available"
              : `${utilization}%`}
          </span>

        </div>

        {utilization !== null ? (

          <div className="h-3 overflow-hidden rounded-full bg-slate-200">

            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-500"
              style={{
                width: `${utilization}%`,
              }}
            />

          </div>

        ) : (

          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-500">
            Equipment utilization data is not integrated.
          </div>

        )}

      </div>

    </div>
  );
}