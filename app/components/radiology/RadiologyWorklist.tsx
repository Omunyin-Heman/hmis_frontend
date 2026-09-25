"use client";

import { useEffect, useMemo, useState } from "react";
import RadiologyReportEditor from "@/app/encounters/[id]/components/RadiologyReportEditor";
import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Eye,
  FileText,
  Filter,
  PlayCircle,
  ScanLine,
  Search,
  User,
  Building2,
} from "lucide-react";
import {
  getRadiologyOrders,
  getRadiologyImages,
  updateRadiologyOrder,
  uploadRadiologyImages,
  deleteRadiologyImage,
  getOrthancRadiologyStudies,
  associateRadiologyDicomStudy,
  getAuditLogs,
} from "@/app/lib/api";
/* ==========================================================
   ENUMS
========================================================== */

type WorklistPriority = "Routine" | "Urgent" | "STAT";

type WorklistStatus =
  | "Waiting"
  | "Scheduled"
  | "In Progress"
  | "Completed"
  | "Reported"
  | "Verified"
  | "Cancelled";
type ImagingModality =
  | "X-Ray"
  | "CT"
  | "MRI"
  | "Ultrasound"
  | "Mammography"
  | "DEXA"
  | "Fluoroscopy"
  | "Nuclear Medicine";

/* ==========================================================
   INTERFACES
========================================================== */

interface RadiologyStudy {
  id: number;
  dicomStudyInstanceUid: string | null;
  accessionNumber: string;
  mrn: string;
  patientName: string;
  patientDateOfBirth: string | null;
  age: number;
  sex: "Male" | "Female";
  modality: ImagingModality;
  examination: string;
  clinicalIndication: string;
  department: string;
  requestingClinician: string;
  priority: WorklistPriority;
  status: WorklistStatus;
  createdAt: string;
  performedDate: string | null;
  tat: string;
  appointmentDate: string;
  appointmentTime: string;
}

interface OrthancRadiologyStudy {
  orthanc_study_id: string;
  study_instance_uid: string | null;
  study_date: string | null;
  study_time: string | null;
  study_description: string | null;
  accession_number: string | null;
  patient_id: string | null;
  patient_name: string | null;
  patient_birth_date: string | null;
  patient_sex: string | null;
  series_count: number;
}

interface DashboardStatistic {
  title: string;
  value: number;
  color: "blue" | "emerald" | "amber" | "indigo" | "red";
}

/* ==========================================================
   HELPER COMPONENT PROPS
========================================================== */

interface StatusBadgeProps {
  status: WorklistStatus;
}

interface PriorityBadgeProps {
  priority: WorklistPriority;
}

interface StatisticCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color?: "blue" | "emerald" | "amber" | "indigo" | "red";
}

interface DetailCardProps {
  label: string;
  value: React.ReactNode;
}

interface TimelineItemProps {
  time: string;
  title: string;
  user: string;
}

/* ==========================================================
   STATUS BADGE
========================================================== */

function StatusBadge({ status }: StatusBadgeProps) {
  const styles: Record<WorklistStatus, string> = {
    Waiting:
      "bg-amber-100 text-amber-800 border-amber-200",
    Scheduled:
      "bg-sky-100 text-sky-800 border-sky-200",
    "In Progress":
      "bg-emerald-100 text-emerald-800 border-emerald-200",
    Completed:
      "bg-violet-100 text-violet-800 border-violet-200",
    Reported:
      "bg-indigo-100 text-indigo-800 border-indigo-200",
    Verified:
      "bg-indigo-100 text-indigo-800 border-indigo-200",
    Cancelled:
      "bg-red-100 text-red-800 border-red-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

/* ==========================================================
   PRIORITY BADGE
========================================================== */

function PriorityBadge({ priority }: PriorityBadgeProps) {
  const styles: Record<WorklistPriority, string> = {
    Routine:
      "bg-green-100 text-green-800 border-green-200",
    Urgent:
      "bg-orange-100 text-orange-800 border-orange-200",
    STAT:
      "bg-red-100 text-red-800 border-red-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}

/* ==========================================================
   STATISTIC CARD
========================================================== */

function StatisticCard({
  title,
  value,
  icon,
  color = "blue",
}: StatisticCardProps) {
  const colors: Record<
    NonNullable<StatisticCardProps["color"]>,
    string
  > = {
    blue: "bg-blue-100 text-blue-700",
    emerald: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-700",
    indigo: "bg-indigo-100 text-indigo-700",
    red: "bg-red-100 text-red-700",
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold text-slate-900">
            {value}
          </h3>
        </div>

        <div
          className={`rounded-2xl p-4 ${colors[color]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================
   DETAIL CARD
========================================================== */

function DetailCard({
  label,
  value,
}: DetailCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>

      <div className="mt-3 text-base font-semibold text-slate-900">
        {value}
      </div>
    </div>
  );
}

/* ==========================================================
   TIMELINE ITEM
========================================================== */

function TimelineItem({
  time,
  title,
  user,
}: TimelineItemProps) {
  return (
    <div className="flex items-start gap-5 p-6">
      <div className="mt-1 rounded-full bg-emerald-100 p-2">
        <CheckCircle2
          size={16}
          className="text-emerald-700"
        />
      </div>

      <div className="flex-1">
        <p className="font-semibold text-slate-900">
          {title}
        </p>

        <p className="mt-1 text-sm text-slate-500">
          {user}
        </p>
      </div>

      <span className="text-sm text-slate-400">
        {time}
      </span>
    </div>
  );
}

/* ==========================================================
   MAIN COMPONENT
========================================================== */

export default function RadiologyWorklist() {
  /* ==========================================================
     MOCK WORKLIST
  ========================================================== */

  const [worklist, setWorklist] = useState<RadiologyStudy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    loadWorklist();
  }, []);

  async function loadWorklist() {
    try {
      setLoading(true);
      setError("");

      const data = await getRadiologyOrders();

      const auditData = await getAuditLogs();

      console.log(
        "RADIOLOGY WORKLIST ORDERS JSON:",
        JSON.stringify(data, null, 2)
      );

      const results = Array.isArray(data)
        ? data
        : data?.results ?? [];

      const auditResults = Array.isArray(auditData)
        ? auditData
        : auditData?.results ?? [];

      setAuditLogs(auditResults);

      const calculateAge = (dateOfBirth: string) => {
        if (!dateOfBirth) return 0;

        const birthDate = new Date(dateOfBirth);
        const today = new Date();

        let age =
          today.getFullYear() -
          birthDate.getFullYear();

        const monthDifference =
          today.getMonth() -
          birthDate.getMonth();

        if (
          monthDifference < 0 ||
          (
            monthDifference === 0 &&
            today.getDate() < birthDate.getDate()
          )
        ) {
          age--;
        }

        return age;
      };

      const formatEAT = (dateTime: string | null) => {
        if (!dateTime) return "—";

        return new Intl.DateTimeFormat("en-KE", {
          timeZone: "Africa/Nairobi",
          dateStyle: "medium",
          timeStyle: "short",
        }).format(new Date(dateTime));
      };

      const calculateTAT = (
        createdAt: string,
        performedDate: string | null
      ) => {
        if (!performedDate) return "In progress";

        const start = new Date(createdAt).getTime();
        const end = new Date(performedDate).getTime();

        if (Number.isNaN(start) || Number.isNaN(end) || end < start) {
          return "—";
        }

        const totalMinutes = Math.floor((end - start) / 60000);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        if (hours === 0) {
          const seconds = Math.floor(
            (end - start) / 1000
          ) % 60;

          return `${minutes}m ${seconds}s`;
        }

        return `${hours}h ${minutes}m`;
      };

      const mappedStudies: RadiologyStudy[] =
        results.map((order: any) => ({
          id: order.id,

          dicomStudyInstanceUid:
            order.dicom_study_instance_uid ?? null,

          accessionNumber:
            `RAD-${String(order.id).padStart(6, "0")}`,
          mrn: order.patient_name?.split(" - ")[0] ?? "",
          patientName:
            order.patient_name?.split(" - ")[1] ??
            order.patient_name ??
            "Unknown Patient",
            patientDateOfBirth:
              order.patient_date_of_birth ?? null,
          age: calculateAge(
            order.patient_date_of_birth
          ),
          sex:
            order.patient_gender === "F"
              ? "Female"
              : "Male",
          modality:
            order.study_name?.includes("CT")
              ? "CT"
              : order.study_name?.includes("MRI")
                ? "MRI"
                : order.study_name?.includes("Ultrasound")
                  ? "Ultrasound"
                  : order.study_name?.includes("Mammography")
                    ? "Mammography"
                    : "X-Ray",
          examination:
            order.study_name ?? "Radiology Examination",
          clinicalIndication:
            order.clinical_indication ?? "",
          department: "—",
          requestingClinician:
            order.ordered_by
              ? `User #${order.ordered_by}`
              : "—",
          priority:
            order.priority ?? "Routine",
          status:
            order.status === "Ordered"
              ? "Waiting"
              : order.status,
          createdAt: order.created_at,
          performedDate: order.performed_date ?? null,
          tat: calculateTAT(
            order.created_at,
            order.performed_date ?? null
          ),
          appointmentDate:
            order.scheduled_date
              ? order.scheduled_date.slice(0, 10)
              : "",
          appointmentTime:
            order.scheduled_date
              ? new Date(order.scheduled_date)
                  .toTimeString()
                  .slice(0, 5)
              : "",
        }));

      setWorklist(mappedStudies);
    } catch (err) {
      console.error(
        "Failed to load radiology worklist:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load radiology worklist."
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     STATE
  ========================================================== */

  const [searchTerm, setSearchTerm] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<WorklistStatus | "All">("All");

  const [priorityFilter, setPriorityFilter] =
    useState<WorklistPriority | "All">("All");

  const [selectedStudyId, setSelectedStudyId] =
    useState<number | null>(null);

  const [showReporting, setShowReporting] = useState(false);

  const [showDicomAssociation, setShowDicomAssociation] =
    useState(false);

  const [orthancStudies, setOrthancStudies] =
    useState<OrthancRadiologyStudy[]>([]);

  const [loadingOrthancStudies, setLoadingOrthancStudies] =
    useState(false);

  const [associatingDicom, setAssociatingDicom] =
    useState(false);

  const [showImageUpload, setShowImageUpload] =
  useState(false);

  const [showImageViewer, setShowImageViewer] =
  useState(false);

  const [radiologyImages, setRadiologyImages] =
    useState<any[]>([]);

  const [loadingImages, setLoadingImages] =
    useState(false);

  const [imageViewerMessage, setImageViewerMessage] =
    useState("");

  const [selectedImageFiles, setSelectedImageFiles] =
    useState<File[]>([]);

  const [imageDescription, setImageDescription] =
    useState("");

  const [uploadingImages, setUploadingImages] =
    useState(false);

  const [uploadMessage, setUploadMessage] =
    useState("");

  /* ==========================================================
     FILTERED WORKLIST
  ========================================================== */

  const filteredWorklist = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return worklist.filter((study) => {
      const matchesSearch =
        search === "" ||
        study.patientName
          .toLowerCase()
          .includes(search) ||
        study.mrn
          .toLowerCase()
          .includes(search) ||
        study.accessionNumber
          .toLowerCase()
          .includes(search) ||
        study.examination
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        study.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" ||
        study.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [
    worklist,
    searchTerm,
    statusFilter,
    priorityFilter,
  ]);

  /* ==========================================================
     SELECTED STUDY
  ========================================================== */

  const selectedStudy = useMemo(() => {
    return (
      worklist.find(
        (study) => study.id === selectedStudyId
      ) ?? null
    );
  }, [selectedStudyId, worklist]);

  /* ==========================================================
     DASHBOARD STATISTICS
  ========================================================== */

  const statistics = useMemo<DashboardStatistic[]>(
    () => [
      {
        title: "Total Studies",
        value: worklist.length,
        color: "blue",
      },
      {
        title: "Waiting",
        value: worklist.filter(
          (s) => s.status === "Waiting"
        ).length,
        color: "amber",
      },
      {
        title: "In Progress",
        value: worklist.filter(
          (s) => s.status === "In Progress"
        ).length,
        color: "emerald",
      },
      {
        title: "Reported",
        value: worklist.filter(
          (s) => s.status === "Reported"
        ).length,
        color: "indigo",
      },
    ],
    [worklist]
  );

  /* ==========================================================
     REPORTING QUEUE
  ========================================================== */

  const reportingQueue = useMemo(() => {
    const queue = worklist.filter(
      (study) => study.status === "Completed"
    );

    console.log(
      "REPORTING QUEUE STUDIES:",
      JSON.stringify(
        queue.map((study) => ({
          id: study.id,
          patientName: study.patientName,
          examination: study.examination,
          status: study.status,
          accessionNumber: study.accessionNumber,
        })),
        null,
        2
      )
    );

    return queue;
  }, [worklist]);

  /* ==========================================================
     HELPERS
  ========================================================== */

  function clearFilters() {
    setSearchTerm("");
    setStatusFilter("All");
    setPriorityFilter("All");
  }

  async function loadOrthancStudies() {
    try {
      setLoadingOrthancStudies(true);

      const data = await getOrthancRadiologyStudies();

      console.log(
        "ORTHANC RADIOLOGY STUDIES:",
        JSON.stringify(data, null, 2)
      );

      setOrthancStudies(
        Array.isArray(data)
          ? data
          : data?.results ?? []
      );
    } catch (error) {
      console.error(
        "Failed to load Orthanc studies:",
        error
      );

      setOrthancStudies([]);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to load DICOM studies from Orthanc."
      );
    } finally {
      setLoadingOrthancStudies(false);
    }
  }

  function selectStudy(id: number) {
    setSelectedStudyId(id);
  }

  function formatDicomDate(value: string | null) {
    if (!value || value.length !== 8) {
      return "Not specified";
    }

    return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
  }

  function isDicomPatientMatch(
    orthancStudy: OrthancRadiologyStudy,
    selectedStudy: RadiologyStudy
  ) {
    const dicomNameParts = (
      orthancStudy.patient_name ?? ""
    )
      .replace(/\^/g, " ")
      .replace(/,/g, " ")
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .sort();

    const hmisNameParts = selectedStudy.patientName
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .sort();

    const dicomDob = formatDicomDate(
      orthancStudy.patient_birth_date
    );

    const hmisDob =
      selectedStudy.patientDateOfBirth;

    const namesMatch =
      dicomNameParts.length > 0 &&
      dicomNameParts.length === hmisNameParts.length &&
      dicomNameParts.every(
        (part, index) =>
          part === hmisNameParts[index]
      );

    const dobMatches =
      dicomDob !== "Not specified" &&
      dicomDob === hmisDob;

    return namesMatch && dobMatches;
  }

  async function associateDicomStudy(
    studyInstanceUid: string
  ) {
    if (!selectedStudy) {
      return;
    }

    try {
      setAssociatingDicom(true);

      const data = await associateRadiologyDicomStudy(
        selectedStudy.id,
        studyInstanceUid
      );

      console.log(
        "DICOM STUDY ASSOCIATED:",
        data
      );

      setWorklist((current) =>
        current.map((study) =>
          study.id === selectedStudy.id
            ? {
                ...study,
                dicomStudyInstanceUid:
                  studyInstanceUid,
              }
            : study
        )
      );

      setShowDicomAssociation(false);

      alert(
        "DICOM study associated successfully."
      );
    } catch (error) {
      console.error(
        "Failed to associate DICOM study:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to associate the DICOM study."
      );
    } finally {
      setAssociatingDicom(false);
    }
  }

  async function startExamination() {
    if (!selectedStudy) {
      return;
    }

    try {
      await updateRadiologyOrder(selectedStudy.id, {
        status: "In Progress",
      });

      setWorklist((current) =>
        current.map((study) =>
          study.id === selectedStudy.id
            ? {
                ...study,
                status: "In Progress",
              }
            : study
        )
      );
    } catch (error) {
      console.error(
        "Failed to start examination:",
        error
      );

      alert(
        "Failed to start the examination. Please try again."
      );
    }
  }

  async function markCompleted() {
    if (!selectedStudy) {
      return;
    }

    try {
      await updateRadiologyOrder(selectedStudy.id, {
        status: "Completed",
      });

      setWorklist((current) =>
        current.map((study) =>
          study.id === selectedStudy.id
            ? {
                ...study,
                status: "Completed",
              }
            : study
        )
      );
    } catch (error) {
      console.error(
        "Failed to complete examination:",
        error
      );

      alert(
        "Failed to mark the examination as completed. Please try again."
      );
    }
  }

  async function cancelExamination() {
    if (!selectedStudy) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel the examination for ${selectedStudy.patientName}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await updateRadiologyOrder(selectedStudy.id, {
        status: "Cancelled",
      });

      setWorklist((current) =>
        current.map((study) =>
          study.id === selectedStudy.id
            ? {
                ...study,
                status: "Cancelled",
              }
            : study
        )
      );

      alert("Examination cancelled successfully.");
    } catch (error) {
      console.error("Failed to cancel examination:", error);

      alert(
        "Failed to cancel the examination. Please try again."
      );
    }
  }

  async function handleImageUpload() {
    if (!selectedStudy) {
      alert("Please select a radiology study first.");
      return;
    }

    if (selectedImageFiles.length === 0) {
      alert("Please select at least one image.");
      return;
    }

    try {
      setUploadingImages(true);
      setUploadMessage("");

      for (const file of selectedImageFiles) {
        const formData = new FormData();

        formData.append(
          "order",
          String(selectedStudy.id)
        );

        formData.append("image", file);

        formData.append(
          "description",
          imageDescription.trim() ||
            `${selectedStudy.examination} image`
        );

        await uploadRadiologyImages(formData);
      }

      setUploadMessage(
        `${selectedImageFiles.length} image${
          selectedImageFiles.length > 1 ? "s" : ""
        } uploaded successfully.`
      );

      setSelectedImageFiles([]);
      setImageDescription("");

    } catch (error) {
      console.error(
        "Failed to upload radiology images:",
        error
      );

      setUploadMessage(
        error instanceof Error
          ? error.message
          : "Failed to upload radiology images."
      );
    } finally {
      setUploadingImages(false);
    }
  }

  async function handleDeleteImage(imageId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this radiology image?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteRadiologyImage(imageId);

      setRadiologyImages((current) =>
        current.filter((image) => image.id !== imageId)
      );

      setImageViewerMessage("Image deleted successfully.");
    } catch (error) {
      console.error("Failed to delete radiology image:", error);

      setImageViewerMessage(
        "Failed to delete the image. Please try again."
      );
    }
  }

  async function handleViewImages(study: RadiologyStudy) {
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

      console.log("OPENING OHIF:", ohifUrl);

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
      setLoadingImages(true);
      setImageViewerMessage("");

      const images = await getRadiologyImages(study.id);

      console.log(
        "RADIOLOGY IMAGE API RESPONSE:",
        images
      );

      setRadiologyImages(
        Array.isArray(images)
          ? images
          : images?.results ?? []
      );

      setShowImageViewer(true);
    } catch (error) {
      console.error(
        "Failed to load radiology images:",
        error
      );

      setRadiologyImages([]);

      setImageViewerMessage(
        error instanceof Error
          ? error.message
          : "Failed to load radiology images."
      );

      setShowImageViewer(true);
    } finally {
      setLoadingImages(false);
    }
  }

  function openReporting() {
    if (!selectedStudy) return;

    if (
      selectedStudy.status !== "Completed" &&
      selectedStudy.status !== "Reported"
    ) {
      alert("Reporting is available only after the examination is completed.");
      return;
    }

    setShowReporting(true);
  }

  function viewVerifiedReport() {
    if (!selectedStudy) return;

    if (selectedStudy.status !== "Verified") {
      return;
    }

    setShowReporting(true);
  }

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div className="space-y-8">
      {/* ======================================================
          ENTERPRISE PAGE HEADER
      ====================================================== */}

      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-blue-900 to-cyan-800 p-8 text-white shadow-xl">
        <div className="flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-5">
            <div className="rounded-3xl bg-white/15 p-5 backdrop-blur">
              <ClipboardList size={42} />
            </div>

            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Radiology Worklist
              </h1>

              <p className="mt-2 text-blue-100">
                Enterprise Radiology Information System (RIS)
              </p>

              <p className="mt-1 max-w-3xl text-sm text-blue-200">
                Monitor imaging workflow, patient queue,
                reporting progress and modality utilization
                from a single enterprise dashboard.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/10 p-5 backdrop-blur">
              <p className="text-xs uppercase tracking-widest text-blue-200">
                Active Queue
              </p>

              <h2 className="mt-3 text-4xl font-bold">
                {filteredWorklist.length}
              </h2>

              <p className="mt-1 text-sm text-blue-100">
                Imaging Studies
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-5 backdrop-blur">
              <p className="text-xs uppercase tracking-widest text-blue-200">
                Today's Date
              </p>

              <h2 className="mt-3 text-lg font-semibold">
                {new Date().toLocaleDateString()}
              </h2>

              <p className="mt-1 text-sm text-blue-100">
                Enterprise RIS
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================
          KPI DASHBOARD
      ====================================================== */}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {statistics.map((stat) => (
          <StatisticCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            color={stat.color}
            icon={
              stat.title === "Total Studies" ? (
                <ClipboardList size={28} />
              ) : stat.title === "Waiting" ? (
                <Clock3 size={28} />
              ) : stat.title === "In Progress" ? (
                <Activity size={28} />
              ) : (
                <CheckCircle2 size={28} />
              )
            }
          />
        ))}
      </div>

      {/* ======================================================
          SEARCH & FILTER TOOLBAR
      ====================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-6">
          <div className="flex items-center gap-3">
            <Filter
              size={22}
              className="text-blue-600"
            />

            <div>
              <h2 className="text-xl font-bold">
                Search & Filters
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Locate imaging requests by patient,
                accession number, examination, status or
                priority.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-4">
          {/* Search */}

          <div className="lg:col-span-2">
            <label className="mb-2 block text-sm font-medium">
              Search Worklist
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-4 text-slate-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(e.target.value)
                }
                placeholder="Patient, MRN, accession, examination..."
                className="w-full rounded-2xl border border-slate-300 py-4 pl-12 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Status */}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Workflow Status
            </label>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as
                    | WorklistStatus
                    | "All"
                )
              }
              className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="All">
                All Statuses
              </option>

              <option value="Waiting">
                Waiting
              </option>

              <option value="Scheduled">
                Scheduled
              </option>

              <option value="In Progress">
                In Progress
              </option>

              <option value="Completed">
                Completed
              </option>

              <option value="Reported">
                Reported
              </option>

              <option value="Cancelled">
                Cancelled
              </option>
            </select>
          </div>

          {/* Priority */}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Priority
            </label>

            <select
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(
                  e.target.value as
                    | WorklistPriority
                    | "All"
                )
              }
              className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="All">
                All Priorities
              </option>

              <option value="Routine">
                Routine
              </option>

              <option value="Urgent">
                Urgent
              </option>

              <option value="STAT">
                STAT
              </option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-slate-200 bg-slate-50 px-6 py-5 md:flex-row md:items-center md:justify-between">
          <div className="text-sm text-slate-600">
            Showing{" "}
            <span className="font-semibold">
              {filteredWorklist.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold">
              {worklist.length}
            </span>{" "}
            imaging studies.
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-xl border border-slate-300 bg-white px-5 py-2 font-medium transition hover:bg-slate-100"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* ======================================================
          ENTERPRISE RADIOLOGY WORKLIST TABLE
      ====================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ClipboardList
                size={22}
                className="text-blue-600"
              />

              <div>
                <h2 className="text-xl font-bold">
                  Enterprise Worklist
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Live imaging requests awaiting
                  acquisition, reporting and completion.
                </p>
              </div>
            </div>

            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              {filteredWorklist.length} Studies
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-100">
              <tr className="text-left text-sm font-semibold text-slate-700">
                <th className="px-6 py-4">
                  Patient
                </th>

                <th className="px-6 py-4">
                  Accession
                </th>

                <th className="px-6 py-4">
                  Examination
                </th>

                <th className="px-6 py-4">
                  Modality
                </th>

                <th className="px-6 py-4">
                  Department
                </th>

                <th className="px-6 py-4">
                  Priority
                </th>

                <th className="px-6 py-4">
                  Status
                </th>

                <th className="px-6 py-4">
                  Appointment
                </th>

                <th className="px-6 py-4 text-center">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredWorklist.map((study) => (
                <tr
                  key={study.id}
                  className={`border-t transition hover:bg-slate-50 ${
                    selectedStudy?.id === study.id
                      ? "bg-blue-50"
                      : ""
                  }`}
                >
                  {/* Patient */}

                  <td className="px-6 py-5">
                    <div className="flex items-start gap-3">
                      <div className="rounded-full bg-slate-100 p-2">
                        <User
                          size={18}
                          className="text-slate-600"
                        />
                      </div>

                      <div>
                        <p className="font-semibold">
                          {study.patientName}
                        </p>

                        <p className="text-sm text-slate-500">
                          {study.mrn}
                        </p>

                        <p className="text-xs text-slate-400">
                          {study.age} yrs • {study.sex}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Accession */}

                  <td className="px-6 py-5">
                    <span className="font-mono text-sm">
                      {study.accessionNumber}
                    </span>
                  </td>

                  {/* Examination */}

                  <td className="px-6 py-5">
                    <div>
                      <p className="font-medium">
                        {study.examination}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {study.requestingClinician}
                      </p>
                    </div>
                  </td>

                  {/* Modality */}

                  <td className="px-6 py-5">
                    <span className="inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {study.modality}
                    </span>
                  </td>

                  {/* Department */}

                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <Building2
                        size={15}
                        className="text-slate-400"
                      />

                      {study.department}
                    </div>
                  </td>

                  {/* Priority */}

                  <td className="px-6 py-5">
                    <PriorityBadge
                      priority={study.priority}
                    />
                  </td>

                  {/* Status */}

                  <td className="px-6 py-5">
                    <StatusBadge
                      status={study.status}
                    />
                  </td>

                  {/* Appointment */}

                  <td className="px-6 py-5">
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar
                          size={15}
                          className="text-slate-500"
                        />

                        {study.appointmentDate}
                      </div>

                      <div className="flex items-center gap-2 text-slate-500">
                        <Clock3 size={15} />

                        {study.appointmentTime}
                      </div>
                    </div>
                  </td>

                  {/* Actions */}

                  <td className="px-6 py-5">
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          selectStudy(study.id)
                        }
                        className="rounded-xl border border-blue-200 bg-blue-50 p-2 text-blue-700 transition hover:bg-blue-100"
                        title="View Details"
                        aria-label={`View details for ${study.patientName}`}
                      >
                        <Eye size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          selectStudy(study.id)
                        }
                        className="rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 transition hover:bg-emerald-100"
                        title="Start Examination"
                        aria-label={`Start examination for ${study.patientName}`}
                      >
                        <PlayCircle size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          selectStudy(study.id)
                        }
                        className="rounded-xl border border-indigo-200 bg-indigo-50 p-2 text-indigo-700 transition hover:bg-indigo-100"
                        title="Reporting"
                        aria-label={`Open reporting for ${study.patientName}`}
                      >
                        <FileText size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredWorklist.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20">
              <ScanLine
                size={60}
                className="mb-4 text-slate-300"
              />

              <h3 className="text-lg font-semibold text-slate-700">
                No Imaging Studies Found
              </h3>

              <p className="mt-2 text-slate-500">
                Adjust your search criteria or filters
                to display studies.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ======================================================
          PATIENT EXAMINATION DETAILS & WORKFLOW
      ====================================================== */}

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Patient / Examination Details */}

        <div className="xl:col-span-2">
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <div className="flex items-center gap-3">
                <User
                  size={22}
                  className="text-blue-600"
                />

                <div>
                  <h2 className="text-xl font-bold">
                    Examination Details
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Review patient demographics,
                    examination request and workflow
                    information before proceeding.
                  </p>
                </div>
              </div>
            </div>

            {selectedStudy ? (
              <div className="space-y-8 p-6">
                {/* Patient Summary */}

                <div>
                  <h3 className="mb-4 text-lg font-semibold">
                    Patient Information
                  </h3>

                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                    <DetailCard
                      label="Patient"
                      value={selectedStudy.patientName}
                    />

                    <DetailCard
                      label="MRN"
                      value={selectedStudy.mrn}
                    />

                    <DetailCard
                      label="Age / Sex"
                      value={`${selectedStudy.age} yrs • ${selectedStudy.sex}`}
                    />

                    <DetailCard
                      label="Accession"
                      value={
                        selectedStudy.accessionNumber
                      }
                    />
                  </div>
                </div>

                {/* Examination Information */}

                <div>
                  <h3 className="mb-4 text-lg font-semibold">
                    Examination Information
                  </h3>

                  <div className="grid gap-5 lg:grid-cols-2">
                    <DetailCard
                      label="Requested Examination"
                      value={selectedStudy.examination}
                    />

                    <DetailCard
                      label="Imaging Modality"
                      value={selectedStudy.modality}
                    />

                    <DetailCard
                      label="Department"
                      value={selectedStudy.department}
                    />

                    <DetailCard
                      label="Requesting Clinician"
                      value={
                        selectedStudy.requestingClinician
                      }
                    />

                    <DetailCard
                      label="Priority"
                      value={
                        <PriorityBadge
                          priority={
                            selectedStudy.priority
                          }
                        />
                      }
                    />

                    <DetailCard
                      label="Current Status"
                      value={
                        <StatusBadge
                          status={selectedStudy.status}
                        />
                      }
                    />
                    <DetailCard
                      label="Turnaround Time"
                      value={selectedStudy.tat}
                    />
                  </div>
                </div>

                {/* Clinical Information */}

                <div>
                  <h3 className="mb-4 text-lg font-semibold">
                    Clinical Information
                  </h3>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-sm font-medium text-slate-500">
                      Clinical Indication
                    </p>

                    <p className="mt-3 text-slate-800">
                      {
                        selectedStudy.clinicalIndication
                      }
                    </p>
                  </div>
                </div>

                {/* Appointment */}

                <div>
                  <h3 className="mb-4 text-lg font-semibold">
                    Appointment Details
                  </h3>

                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <Calendar
                        size={20}
                        className="text-blue-600"
                      />

                      <div>
                        <p className="text-sm text-slate-500">
                          Date
                        </p>

                        <p className="font-semibold">
                          {
                            selectedStudy.appointmentDate
                          }
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <Clock3
                        size={20}
                        className="text-blue-600"
                      />

                      <div>
                        <p className="text-sm text-slate-500">
                          Time
                        </p>

                        <p className="font-semibold">
                          {
                            selectedStudy.appointmentTime
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20">
                <ClipboardList
                  size={60}
                  className="mb-4 text-slate-300"
                />

                <h3 className="text-lg font-semibold text-slate-700">
                  No Study Selected
                </h3>

                <p className="mt-2 text-slate-500">
                  Select a study from the worklist to
                  display detailed examination
                  information.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Workflow Actions */}

        <div>
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h2 className="text-xl font-bold">
                Workflow Actions
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Execute imaging workflow for the
                selected examination.
              </p>
            </div>

            <div className="space-y-4 p-6">
              <button
                type="button"
                onClick={startExamination}
                disabled={
                  !selectedStudy ||
                  (selectedStudy.status !== "Waiting" &&
                    selectedStudy.status !== "Scheduled")
                }
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-blue-600 px-5 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <PlayCircle size={20} />
                Start Examination
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowDicomAssociation(true);
                  loadOrthancStudies();
                }}
                disabled={!selectedStudy}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ScanLine size={20} />
                Associate DICOM Study
              </button>

              <button
                type="button"
                onClick={() => {
                  setUploadMessage("");
                  setShowImageUpload(true);
                }}
                disabled={
                  !selectedStudy ||
                  selectedStudy.status !== "In Progress"
                }
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-emerald-600 px-5 py-4 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ScanLine size={20} />
                Upload Images
              </button>

              <button
                type="button"
                onClick={openReporting}
                disabled={
                  !selectedStudy ||
                  (selectedStudy.status !== "Completed" &&
                    selectedStudy.status !== "Reported")
                }
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-indigo-600 px-5 py-4 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FileText size={20} />
                Open Reporting
              </button>

              <button
                type="button"
                onClick={viewVerifiedReport}
                disabled={
                  !selectedStudy ||
                  selectedStudy.status !== "Verified"
                }
                className="flex w-full items-center justify-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 font-semibold text-green-700 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FileText size={20} />
                View Verified Report
              </button>

              <button
                type="button"
                onClick={markCompleted}
                disabled={
                  !selectedStudy ||
                  selectedStudy.status !== "In Progress"
                }
                className="flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-300 bg-white px-5 py-4 font-semibold transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 size={20} />
                Mark Completed
              </button>

              <button
                type="button"
                onClick={cancelExamination}
                disabled={
                  !selectedStudy ||
                  selectedStudy.status === "Completed" ||
                  selectedStudy.status === "Reported" ||
                  selectedStudy.status === "Verified" ||
                  selectedStudy.status === "Cancelled"
                }
                className="flex w-full items-center justify-center gap-3 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <AlertTriangle size={20} />
                Cancel Examination
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================
      DICOM STUDY ASSOCIATION
      ====================================================== */}
      {showDicomAssociation && selectedStudy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-6">
          <div className="w-full max-w-4xl rounded-3xl bg-white shadow-2xl">

            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-200 p-6">
              <div>
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-cyan-100 p-3">
                    <ScanLine
                      size={24}
                      className="text-cyan-700"
                    />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      Associate DICOM Study
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Select the DICOM study from Orthanc that belongs to this
                      radiology order.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!associatingDicom) {
                    setShowDicomAssociation(false);
                  }
                }}
                disabled={associatingDicom}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="text-xl leading-none">
                  ×
                </span>
              </button>
            </div>

            {/* Selected HMIS Order */}
            <div className="border-b border-slate-200 bg-slate-50 p-6">
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">
                  HMIS Patient / Radiology Order
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  This is the patient currently selected in the HMIS worklist.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Patient
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedStudy.patientName}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Patient Number
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedStudy.mrn || "Not specified"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Date of Birth
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedStudy.patientDateOfBirth || "Not specified"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Examination
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedStudy.examination}
                  </p>
                </div>

              </div>

              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                  Identity Check
                </p>

                <p className="mt-1 text-sm text-amber-800">
                  Confirm that the DICOM patient identity below corresponds to the
                  selected HMIS patient before associating the study.
                </p>
              </div>
            </div>

            {/* Orthanc Studies */}
            <div className="max-h-[55vh] overflow-y-auto p-6">

              {loadingOrthancStudies ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-sm font-medium text-slate-500">
                    Loading DICOM studies from Orthanc...
                  </div>
                </div>
              ) : orthancStudies.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                  <ScanLine
                    size={36}
                    className="mx-auto text-slate-400"
                  />

                  <h3 className="mt-4 font-semibold text-slate-900">
                    No DICOM studies found
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Orthanc currently has no studies available for association.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">

                  {orthancStudies.map((orthancStudy) => (
                    <div
                      key={
                        orthancStudy.orthanc_study_id
                      }
                      className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-cyan-300 hover:bg-cyan-50/30"
                    >
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                        <div className="min-w-0 flex-1">

                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-slate-900">
                              {orthancStudy.patient_name ||
                                "Unknown Patient"}
                            </h3>

                            {selectedStudy && (
                              isDicomPatientMatch(
                                orthancStudy,
                                selectedStudy
                              ) ? (
                                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                  Patient Match
                                </span>
                              ) : (
                                <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
                                  Identity Mismatch
                                </span>
                              )
                            )}

                            {orthancStudy.patient_sex && (
                              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                {orthancStudy.patient_sex}
                              </span>
                            )}

                            <span className="rounded-full bg-cyan-100 px-2.5 py-1 text-xs font-medium text-cyan-700">
                              {orthancStudy.series_count}{" "}
                              {orthancStudy.series_count === 1
                                ? "Series"
                                : "Series"}
                            </span>
                          </div>

                          <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">

                            <div>
                              <span className="font-medium text-slate-500">
                                Study Description:
                              </span>{" "}
                              <span className="text-slate-800">
                                {orthancStudy.study_description ||
                                  "Not specified"}
                              </span>
                            </div>

                            <div>
                              <span className="font-medium text-slate-500">
                                Patient ID:
                              </span>{" "}
                              <span className="text-slate-800">
                                {orthancStudy.patient_id ||
                                  "Not specified"}
                              </span>
                            </div>

                            <div>
                              <span className="font-medium text-slate-500">
                                Patient Name:
                              </span>{" "}
                              <span className="text-slate-800">
                                {orthancStudy.patient_name ||
                                  "Not specified"}
                              </span>
                            </div>

                            <div>
                              <span className="font-medium text-slate-500">
                                Date of Birth:
                              </span>{" "}
                              <span className="text-slate-800">
                                {formatDicomDate(
                                  orthancStudy.patient_birth_date
                                )}
                              </span>
                            </div>

                            <div>
                              <span className="font-medium text-slate-500">
                                Study Date:
                              </span>{" "}
                              <span className="text-slate-800">
                                {formatDicomDate(
                                  orthancStudy.study_date
                                )}
                              </span>
                            </div>

                            <div>
                              <span className="font-medium text-slate-500">
                                Accession:
                              </span>{" "}
                              <span className="text-slate-800">
                                {orthancStudy.accession_number ||
                                  "Not specified"}
                              </span>
                            </div>

                          </div>

                          <div className="mt-4 rounded-2xl border border-cyan-200 bg-cyan-50 p-4">
                            <div className="flex items-start gap-3">
                              <ScanLine
                                size={20}
                                className="mt-0.5 shrink-0 text-cyan-700"
                              />

                              <div className="min-w-0">
                                <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">
                                  DICOM Identity
                                </p>

                                <p className="mt-1 text-sm text-cyan-900">
                                  Verify the patient name and date of birth against the
                                  selected HMIS patient before associating this study.
                                </p>

                                <div className="mt-3 rounded-xl bg-white p-3">
                                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Study Instance UID
                                  </p>

                                  <p className="mt-1 break-all font-mono text-xs text-slate-700">
                                    {orthancStudy.study_instance_uid ||
                                      "Unavailable"}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>

                        </div>

                        <div className="flex shrink-0 lg:w-48">
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                selectedStudy &&
                                orthancStudy.study_instance_uid
                              ) {
                                associateDicomStudy(
                                  orthancStudy.study_instance_uid
                                );
                              }
                            }}
                            disabled={
                              associatingDicom ||
                              !orthancStudy.study_instance_uid ||
                              !selectedStudy ||
                              !isDicomPatientMatch(
                                orthancStudy,
                                selectedStudy
                              )
                            }
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <ScanLine size={18} />

                            {associatingDicom
                              ? "Associating..."
                              : selectedStudy &&
                                  isDicomPatientMatch(
                                    orthancStudy,
                                    selectedStudy
                                  )
                                ? "Associate Study"
                                : "Identity Mismatch"}
                          </button>
                        </div>

                      </div>
                    </div>
                  ))}

                </div>
              )}

            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 p-6">

              <p className="text-xs text-slate-500">
                Studies shown here are retrieved directly from Orthanc.
              </p>

              <button
                type="button"
                onClick={() => {
                  if (!associatingDicom) {
                    setShowDicomAssociation(false);
                  }
                }}
                disabled={associatingDicom}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Close
              </button>

            </div>

          </div>
        </div>
      )}

      {/* ======================================================
          RADIOLOGY IMAGE UPLOAD
      ====================================================== */}

      {showImageUpload && selectedStudy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-6">
          <div className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl">

            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-200 p-6">
              <div>
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-emerald-100 p-3">
                    <ScanLine
                      size={24}
                      className="text-emerald-700"
                    />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      Upload Radiology Images
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Upload images for the selected radiology study.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!uploadingImages) {
                    setShowImageUpload(false);
                    setSelectedImageFiles([]);
                    setImageDescription("");
                    setUploadMessage("");
                  }
                }}
                disabled={uploadingImages}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="text-xl leading-none">
                  ×
                </span>
              </button>
            </div>

            {/* Selected Study */}
            <div className="border-b border-slate-200 bg-slate-50 p-6">
              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Patient
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedStudy.patientName}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Examination
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedStudy.examination}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Accession Number
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedStudy.accessionNumber}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Priority
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedStudy.priority}
                  </p>
                </div>

              </div>
            </div>

            {/* Upload Form */}
            <div className="space-y-6 p-6">

              {/* File Input */}
              <div>
                <label
                  htmlFor="radiology-image-upload"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Select Image Files
                </label>

                <input
                  id="radiology-image-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingImages}
                  onChange={(event) => {
                    const files = Array.from(
                      event.target.files ?? []
                    );

                    setSelectedImageFiles(files);
                    setUploadMessage("");
                  }}
                  className="block w-full cursor-pointer rounded-2xl border border-slate-300 bg-white p-3 text-sm text-slate-700 file:mr-4 file:rounded-xl file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                />

                <p className="mt-2 text-xs text-slate-500">
                  Supported image files can be selected. Multiple images may be uploaded together.
                </p>
              </div>

              {/* Selected Files */}
              {selectedImageFiles.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-3 text-sm font-semibold text-slate-800">
                    Selected Files ({selectedImageFiles.length})
                  </p>

                  <div className="space-y-2">
                    {selectedImageFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between rounded-xl bg-white px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {file.name}
                          </p>

                          <p className="text-xs text-slate-500">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>

                        <span className="ml-4 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                          Ready
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              <div>
                <label
                  htmlFor="radiology-image-description"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Image Description
                </label>

                <textarea
                  id="radiology-image-description"
                  value={imageDescription}
                  onChange={(event) =>
                    setImageDescription(event.target.value)
                  }
                  disabled={uploadingImages}
                  rows={3}
                  placeholder="Optional description, e.g. PA chest view"
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-100"
                />
              </div>

              {/* Upload Message */}
              {uploadMessage && (
                <div
                  className={`rounded-2xl border px-4 py-3 text-sm ${
                    uploadMessage.includes("successfully")
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {uploadMessage}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={() => {
                    if (!uploadingImages) {
                      setShowImageUpload(false);
                      setSelectedImageFiles([]);
                      setImageDescription("");
                      setUploadMessage("");
                    }
                  }}
                  disabled={uploadingImages}
                  className="rounded-2xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleImageUpload}
                  disabled={
                    uploadingImages ||
                    selectedImageFiles.length === 0
                  }
                  className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ScanLine size={18} />

                  {uploadingImages
                    ? "Uploading..."
                    : "Upload Images"}
                </button>

              </div>

            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          RADIOLOGY IMAGE VIEWER
      ====================================================== */}

      {showImageViewer && selectedStudy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-6">
          <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">

            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-200 p-6">
              <div>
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
                      {selectedStudy.patientName} •{" "}
                      {selectedStudy.examination}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowImageViewer(false);
                  setRadiologyImages([]);
                  setImageViewerMessage("");
                }}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close image viewer"
              >
                <span className="text-2xl leading-none">
                  ×
                </span>
              </button>
            </div>

            {/* Study Information */}
            <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Patient
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedStudy.patientName}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Examination
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedStudy.examination}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Accession
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedStudy.accessionNumber}
                  </p>
                </div>
              </div>
            </div>

            {/* Image Area */}
            <div className="min-h-0 flex-1 overflow-y-auto bg-slate-100 p-6">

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
                <div className="grid gap-6 md:grid-cols-2">
                  {radiologyImages.map((image) => {
                    const apiBase =
                      process.env.NEXT_PUBLIC_API_URL ??
                      "http://localhost:8000";

                    const imagePath = image.image ?? "";

                    const imageUrl = imagePath.startsWith("http")
                      ? imagePath
                      : imagePath.startsWith("/media/")
                        ? `${apiBase}${imagePath}`
                        : `${apiBase}/media${imagePath.startsWith("/") ? imagePath : `/${imagePath}`}`;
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
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="font-semibold text-slate-900">
                                {image.description ||
                                  "Radiology Image"}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                Uploaded{" "}
                                {image.uploaded_at
                                  ? new Date(
                                      image.uploaded_at
                                    ).toLocaleString()
                                  : "Unknown time"}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDeleteImage(image.id)}
                              className="shrink-0 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">
                {radiologyImages.length}{" "}
                {radiologyImages.length === 1
                  ? "image"
                  : "images"}{" "}
                available
              </p>

              <button
                type="button"
                onClick={() => {
                  setShowImageViewer(false);
                  setRadiologyImages([]);
                  setImageViewerMessage("");
                }}
                className="rounded-2xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================
      RADIOLOGY REPORTING
      ====================================================== */}

      {showReporting && selectedStudy && (
        <div className="mt-6">
          <RadiologyReportEditor
            orderId={selectedStudy.id}
          />
        </div>
      )}

      {/* ======================================================
          REPORTING QUEUE & PRIORITY MANAGEMENT
      ====================================================== */}

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Reporting Queue */}

        <div className="xl:col-span-2">
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">
                    Reporting Queue
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Examinations awaiting radiologist
                    interpretation.
                  </p>
                </div>

                <span className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
                  {
                    worklist.filter(
                      (study) =>
                        study.status ===
                        "Completed"
                    ).length
                  }{" "}
                  Pending
                </span>
              </div>
            </div>

            <div className="divide-y divide-slate-200">
              {reportingQueue.length > 0 ? (
                reportingQueue.map((study) => (
                  <div
                    key={study.id}
                    className="flex flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold">
                          {study.patientName}
                        </h3>

                        <PriorityBadge
                          priority={study.priority}
                        />

                        <StatusBadge
                          status={study.status}
                        />
                      </div>

                      <p className="mt-2 text-sm text-slate-600">
                        {study.examination}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {study.modality} •{" "}
                        {study.accessionNumber}
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          selectStudy(study.id)
                        }
                        className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                      >
                        Open Report
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          selectStudy(study.id);
                          handleViewImages(study);
                        }}
                        className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold transition hover:bg-slate-100"
                      >
                        View Images
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-10 text-center text-sm text-slate-500">
                  No studies are currently waiting
                  for reporting.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Priority Management */}

        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h2 className="text-xl font-bold">
                Priority Management
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Monitor high-priority examinations
                requiring immediate action.
              </p>
            </div>

            <div className="space-y-4 p-6">
              <StatisticCard
                title="STAT Studies"
                value={
                  worklist.filter(
                    (study) =>
                      study.priority === "STAT"
                  ).length
                }
                color="red"
                icon={
                  <AlertTriangle size={24} />
                }
              />

              <StatisticCard
                title="Urgent Studies"
                value={
                  worklist.filter(
                    (study) =>
                      study.priority === "Urgent"
                  ).length
                }
                color="amber"
                icon={<Activity size={24} />}
              />

              <StatisticCard
                title="Routine Studies"
                value={
                  worklist.filter(
                    (study) =>
                      study.priority === "Routine"
                  ).length
                }
                color="emerald"
                icon={
                  <CheckCircle2 size={24} />
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================
          AUDIT TRAIL
      ====================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-6">
          <div className="flex items-center gap-3">
            <Activity
              size={22}
              className="text-emerald-600"
            />

            <div>
              <h2 className="text-xl font-bold">
                Audit Trail
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Complete workflow history for
                governance, compliance and quality
                assurance.
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {auditLogs.map((log) => (
            <TimelineItem
              key={log.id}
              time={new Intl.DateTimeFormat("en-KE", {
                timeZone: "Africa/Nairobi",
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(log.timestamp))}
              title={log.action}
              user={log.user_name ?? "Unknown user"}
            />
          ))}
        </div>
      </div>
    </div>
  );
}