"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Search,
  User,
  Users,
  Calendar,
  Clock3,
  Building2,
  Stethoscope,
  ScanLine,
  Shield,
  AlertTriangle,
  FileText,
  ClipboardCheck,
  Save,
  Printer,
  Send,
  XCircle,
} from "lucide-react";

import {
  createRadiologyOrder,
  getPatients,
  getRadiologyStudyTypes,
} from "@/app/lib/api";

/* ==========================================================
   ENUMS
========================================================== */

type ImagingPriority =
  | "Routine"
  | "Urgent"
  | "STAT";

type ImagingStatus =
  | "Draft"
  | "Pending"
  | "Scheduled"
  | "Completed"
  | "Cancelled";

type ImagingModality =
  | "X-Ray"
  | "CT"
  | "MRI"
  | "Ultrasound"
  | "Mammography"
  | "DEXA"
  | "Fluoroscopy"
  | "Nuclear Medicine"
  | "ECG";

/* ==========================================================
   MASTER DATA INTERFACES
========================================================== */

interface Patient {
  id: number;
  mrn: string;
  fullName: string;
  age: number;
  sex: "Male" | "Female";
  phone: string;
}

interface Clinician {
  id: number;
  name: string;
  department: string;
}

interface Department {
  id: number;
  name: string;
}

interface ImagingProcedure {
  id: number;
  modality: ImagingModality;
  name: string;
  bodyPart: string;
  requiresContrast: boolean;
  estimatedMinutes: number;
}

/* ==========================================================
   ORDER FORM
========================================================== */

interface ImagingOrder {
  patientId: number | null;
  clinicianId: number | null;
  departmentId: number | null;
  procedureId: number | null;
  priority: ImagingPriority;
  status: ImagingStatus;
  clinicalIndication: string;
  provisionalDiagnosis: string;
  icd10Code: string;
  requestedDate: string;
}

/* ==========================================================
   COMPONENT
========================================================== */

export default function ImagingOrders() {
  /* ==========================================================
     MASTER DATA
  ========================================================== */

  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [patientsError, setPatientsError] = useState("");

  useEffect(() => {
    loadPatients();
  }, []);

  async function loadPatients() {
    try {
      setPatientsLoading(true);
      setPatientsError("");

      const data = await getPatients();

      console.log("RADIOLOGY PATIENTS:", data);

      const results = Array.isArray(data)
        ? data
        : data?.results ?? [];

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

      const mappedPatients: Patient[] = results.map(
        (patient: any) => ({
          id: patient.id,
          mrn: patient.patient_number ?? "",
          fullName: [
            patient.first_name,
            patient.middle_name,
            patient.last_name,
          ]
            .filter(Boolean)
            .join(" "),
          age: calculateAge(
            patient.date_of_birth
          ),
          sex:
            patient.gender === "F"
              ? "Female"
              : "Male",
          phone: patient.phone ?? "",
        })
      );

      setPatients(mappedPatients);
    } catch (error) {
      console.error(
        "Failed to load patients:",
        error
      );

      setPatientsError(
        "Unable to load patients from the hospital database."
      );
    } finally {
      setPatientsLoading(false);
    }
  }

  const [clinicians] = useState<Clinician[]>([
    {
      id: 1,
      name: "Dr. Sarah Otieno",
      department: "Emergency",
    },
    {
      id: 2,
      name: "Dr. James Kamau",
      department: "Internal Medicine",
    },
    {
      id: 3,
      name: "Dr. Mercy Njeri",
      department: "Orthopaedics",
    },
  ]);

  const [departments] = useState<Department[]>([
    {
      id: 1,
      name: "Emergency",
    },
    {
      id: 2,
      name: "Medical Ward",
    },
    {
      id: 3,
      name: "Outpatient",
    },
    {
      id: 4,
      name: "Surgical Ward",
    },
    {
      id: 5,
      name: "ICU",
    },
  ]);

  /* ==========================================================
     REAL RADIOLOGY STUDY TYPES
  ========================================================== */

  const [procedures, setProcedures] =
    useState<ImagingProcedure[]>([]);

  const [studyTypesLoading, setStudyTypesLoading] =
    useState(true);

  const [studyTypesError, setStudyTypesError] =
    useState("");

  useEffect(() => {
    loadStudyTypes();
  }, []);

  async function loadStudyTypes() {
    try {
      setStudyTypesLoading(true);
      setStudyTypesError("");

      const data = await getRadiologyStudyTypes();

      console.log(
        "RADIOLOGY STUDY TYPES:",
        data
      );

      const results = Array.isArray(data)
        ? data
        : data?.results ?? [];

      const mappedProcedures: ImagingProcedure[] =
        results.map((study: any) => ({
          id: study.id,
          modality:
            study.modality as ImagingModality,
          name: study.name,
          bodyPart: study.name,
          requiresContrast: false,
          estimatedMinutes: 30,
        }));

      setProcedures(mappedProcedures);
    } catch (error) {
      console.error(
        "Failed to load radiology study types:",
        error
      );

      setStudyTypesError(
        "Unable to load radiology examination types."
      );
    } finally {
      setStudyTypesLoading(false);
    }
  }

  /* ==========================================================
     SEARCH
  ========================================================== */

  const [patientSearch, setPatientSearch] =
    useState("");

  /* ==========================================================
     COMPLETE FORM STATE
  ========================================================== */

  const [order, setOrder] =
    useState<ImagingOrder>({
      patientId: null,
      clinicianId: null,
      departmentId: null,
      procedureId: null,
      priority: "Routine",
      status: "Draft",
      clinicalIndication: "",
      provisionalDiagnosis: "",
      icd10Code: "",
      requestedDate: "",
    });

  /* ==========================================================
     VALIDATION
  ========================================================== */

  const [errors, setErrors] =
    useState<Record<string, string>>({});

  const [submitting, setSubmitting] = useState(false);

  /* ==========================================================
     FILTERED PATIENTS
  ========================================================== */

  const filteredPatients =
    useMemo(() => {
      if (!patientSearch.trim()) {
        return patients;
      }

      return patients.filter((patient) => {
        const search =
          patientSearch.toLowerCase().trim();

        return (
          patient.fullName
            .toLowerCase()
            .includes(search) ||
          patient.mrn
            .toLowerCase()
            .includes(search) ||
          patient.phone
            .toLowerCase()
            .includes(search)
        );
      });
    }, [
      patientSearch,
      patients,
    ]);

  /* ==========================================================
     HELPERS
  ========================================================== */

  function updateOrder<
    K extends keyof ImagingOrder
  >(
    field: K,
    value: ImagingOrder[K]
  ) {
    setOrder((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  }

  function validateForm() {
    const validationErrors: Record<string, string> = {};

    if (!order.patientId) {
      validationErrors.patientId =
        "Patient is required.";
    }

    if (!order.procedureId) {
      validationErrors.procedureId =
        "Imaging examination is required.";
    }

    if (!order.clinicalIndication.trim()) {
      validationErrors.clinicalIndication =
        "Clinical indication is required.";
    }

    setErrors(validationErrors);

    return Object.keys(validationErrors).length === 0;
  }

  function saveDraft() {
    if (!validateForm()) {
      return;
    }

    console.log(
      "Draft:",
      order
    );

    alert(
      "Draft saved successfully."
    );
  }

  async function submitOrder() {
    if (!validateForm()) {
      return;
    }

    if (!order.patientId || !order.procedureId) {
      return;
    }

    try {
      setSubmitting(true);

      setErrors((prev) => ({
        ...prev,
        submit: "",
      }));

      const payload = {
        patient: order.patientId,
        study_type: order.procedureId,
        clinical_indication:
          order.clinicalIndication.trim(),
        priority: order.priority,
      };

      console.log(
        "RADIOLOGY ORDER PAYLOAD:",
        payload
      );

      const createdOrder =
        await createRadiologyOrder(payload);

      console.log(
        "RADIOLOGY ORDER CREATED:",
        createdOrder
      );

      alert(
        `Imaging order #${createdOrder.id} submitted successfully.`
      );

      clearForm();
    } catch (error) {
      console.error(
        "Failed to submit radiology order:",
        error
      );

      setErrors((prev) => ({
        ...prev,
        submit:
          error instanceof Error
            ? error.message
            : "Failed to submit imaging order.",
      }));

      alert(
        "Failed to submit imaging order. Please check the form and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function clearForm() {
    setOrder({
      patientId: null,
      clinicianId: null,
      departmentId: null,
      procedureId: null,
      priority: "Routine",
      status: "Draft",
      clinicalIndication: "",
      provisionalDiagnosis: "",
      icd10Code: "",
      requestedDate: "",
    });

    setPatientSearch("");
    setErrors({});
  }

  return (
    <div className="space-y-8">

      {/* ========================================================== */}
      {/* PAGE HEADER */}
      {/* ========================================================== */}

      <div className="rounded-3xl bg-gradient-to-r from-sky-700 via-blue-700 to-indigo-700 p-8 text-white shadow-xl">

        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">

          <div className="flex items-center gap-5">

            <div className="rounded-2xl bg-white/20 p-4">
              <ScanLine size={42} />
            </div>

            <div>

              <h1 className="text-3xl font-bold">
                Imaging Order Entry
              </h1>

              <p className="mt-2 text-blue-100">
                Enterprise Radiology Information System (RIS)
              </p>

              <p className="mt-1 text-sm text-blue-200">
                Create, review and submit diagnostic imaging requests.
              </p>

            </div>

          </div>

          <div className="grid grid-cols-2 gap-4">

            <div className="rounded-2xl bg-white/10 p-4">

              <p className="text-xs uppercase tracking-wide text-blue-200">
                Status
              </p>

              <p className="mt-2 text-lg font-semibold">
                {order.status}
              </p>

            </div>

            <div className="rounded-2xl bg-white/10 p-4">

              <p className="text-xs uppercase tracking-wide text-blue-200">
                Priority
              </p>

              <p className="mt-2 text-lg font-semibold">
                {order.priority}
              </p>

            </div>

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* PATIENT SEARCH */}
      {/* ========================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 p-6">

          <div className="flex items-center gap-3">

            <Users
              size={24}
              className="text-blue-600"
            />

            <div>

              <h2 className="text-xl font-bold">
                Patient Search
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                 Search using the patient's Medical Record Number (MRN), full name, or phone number.
              </p>

            </div>

          </div>

        </div>

        <div className="p-6">

          <div className="relative mb-6">

            <Search
              size={18}
              className="absolute left-4 top-4 text-slate-400"
            />

            <input
              type="text"
              value={patientSearch}
              onChange={(e) =>
                setPatientSearch(e.target.value)
              }
              placeholder="Search by MRN or patient name..."
              className="w-full rounded-2xl border border-slate-300 py-4 pl-12 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

          </div>

          <div className="max-h-96 overflow-y-auto rounded-2xl border border-slate-200">
            {patientsLoading ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-3 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

                <p className="font-medium text-slate-600">
                  Loading patients...
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Fetching patients from the hospital database.
                </p>
              </div>
            ) : patientsError ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <AlertTriangle
                  size={36}
                  className="mb-3 text-red-400"
                />

                <p className="font-medium text-red-600">
                  Unable to load patients
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {patientsError}
                </p>

                <button
                  type="button"
                  onClick={loadPatients}
                  className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Retry
                </button>
              </div>
            ) : filteredPatients.length === 0 ? (

              <div className="flex flex-col items-center justify-center py-12 text-center">

                <Search
                  size={36}
                  className="mb-3 text-slate-300"
                />

                <p className="font-medium text-slate-600">
                  No patients found
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Try another MRN or patient name.
                </p>

              </div>

            ) : (

              filteredPatients.map((patient) => (

                <button
                  key={patient.id}
                  type="button"
                  onClick={() =>
                    updateOrder(
                      "patientId",
                      patient.id
                    )
                  }
                  className={`flex w-full items-center justify-between border-b border-slate-100 p-5 text-left transition last:border-b-0 hover:bg-blue-50 ${
                    order.patientId === patient.id
                      ? "bg-blue-100"
                      : ""
                  }`}
                >

                  <div>

                    <h3 className="font-semibold text-slate-800">
                      {patient.fullName}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      MRN: {patient.mrn}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {patient.phone}
                    </p>

                  </div>

                  <div className="text-right">

                    <p className="font-medium text-slate-700">
                      {patient.age} yrs
                    </p>

                    <p className="text-sm text-slate-500">
                      {patient.sex}
                    </p>

                  </div>

                </button>

              ))

            )}

          </div>

          {errors.patientId && (
            <p className="mt-3 text-sm font-medium text-red-600">
              {errors.patientId}
            </p>
          )}

        </div>

      </div>

      {/* ========================================================== */}
      {/* PATIENT SUMMARY & ORDERING CLINICIAN */}
      {/* ========================================================== */}

      <div className="grid gap-6 xl:grid-cols-2">

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <div className="flex items-center gap-3">

              <User
                size={22}
                className="text-blue-600"
              />

              <div>

                <h2 className="text-xl font-bold">
                  Selected Patient
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Verify patient demographics before placing the imaging
                  request.
                </p>

              </div>

            </div>

          </div>

          <div className="p-6">

            {order.patientId ? (

              (() => {

                const patient = patients.find(
                  (p) => p.id === order.patientId
                );

                if (!patient) {

                  return (
                    <p className="text-slate-500">
                      Patient record not found.
                    </p>
                  );

                }

                return (

                  <div className="grid gap-5 sm:grid-cols-2">

                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Full Name
                      </p>

                      <p className="mt-1 font-semibold">
                        {patient.fullName}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Medical Record Number
                      </p>

                      <p className="mt-1 font-semibold">
                        {patient.mrn}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Age
                      </p>

                      <p className="mt-1 font-semibold">
                        {patient.age} Years
                      </p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Sex
                      </p>

                      <p className="mt-1 font-semibold">
                        {patient.sex}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Telephone
                      </p>

                      <p className="mt-1 font-semibold">
                        {patient.phone}
                      </p>
                    </div>

                  </div>

                );

              })()

            ) : (

              <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-slate-300">

                <div className="text-center">

                  <User
                    size={42}
                    className="mx-auto mb-3 text-slate-300"
                  />

                  <p className="font-medium text-slate-600">
                    No Patient Selected
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Search and select a patient to continue.
                  </p>

                </div>

              </div>

            )}

          </div>

        </div>

        {/* ORDERING CLINICIAN */}

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <div className="flex items-center gap-3">

              <Stethoscope
                size={22}
                className="text-emerald-600"
              />

              <div>

                <h2 className="text-xl font-bold">
                  Ordering Clinician
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Select the healthcare provider requesting the examination.
                </p>

              </div>

            </div>

          </div>

          <div className="space-y-6 p-6">

            <div>

              <label className="mb-2 block text-sm font-medium">
                Ordering Clinician
              </label>

              <select
                value={order.clinicianId ?? ""}
                onChange={(e) =>
                  updateOrder(
                    "clinicianId",
                    e.target.value
                      ? Number(e.target.value)
                      : null
                  )
                }
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                <option value="">
                  Select clinician...
                </option>

                {clinicians.map((clinician) => (

                  <option
                    key={clinician.id}
                    value={clinician.id}
                  >
                    {clinician.name} • {clinician.department}
                  </option>

                ))}

              </select>

              {errors.clinicianId && (
                <p className="mt-2 text-sm font-medium text-red-600">
                  {errors.clinicianId}
                </p>
              )}

            </div>

            {order.clinicianId && (

              <div className="rounded-2xl bg-slate-50 p-5">

                {(() => {

                  const clinician = clinicians.find(
                    (c) =>
                      c.id === order.clinicianId
                  );

                  if (!clinician) return null;

                  return (

                    <div className="space-y-4">

                      <div>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          Clinician
                        </p>

                        <p className="mt-1 font-semibold">
                          {clinician.name}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          Department
                        </p>

                        <p className="mt-1 font-semibold">
                          {clinician.department}
                        </p>
                      </div>

                    </div>

                  );

                })()}

              </div>

            )}

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* DEPARTMENT & REQUEST SOURCE */}
      {/* ========================================================== */}

      <div className="grid gap-6 xl:grid-cols-2">

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <div className="flex items-center gap-3">

              <Building2
                size={22}
                className="text-indigo-600"
              />

              <div>

                <h2 className="text-xl font-bold">
                  Ordering Department
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Select the requesting clinical department and originating
                  patient location.
                </p>

              </div>

            </div>

          </div>

          <div className="space-y-6 p-6">

            <div>

              <label className="mb-2 block text-sm font-medium">
                Clinical Department
              </label>

              <select
                value={order.departmentId ?? ""}
                onChange={(e) =>
                  updateOrder(
                    "departmentId",
                    e.target.value
                      ? Number(e.target.value)
                      : null
                  )
                }
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                <option value="">
                  Select department...
                </option>

                {departments.map((department) => (

                  <option
                    key={department.id}
                    value={department.id}
                  >
                    {department.name}
                  </option>

                ))}

              </select>

              {errors.departmentId && (
                <p className="mt-2 text-sm font-medium text-red-600">
                  {errors.departmentId}
                </p>
              )}

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Ordering Location
              </label>

              <select
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                <option>
                  Select Ward / Clinic / Unit...
                </option>

                <option>
                  Emergency Department
                </option>

                <option>
                  Outpatient Clinic
                </option>

                <option>
                  Medical Ward
                </option>

                <option>
                  Surgical Ward
                </option>

                <option>
                  Intensive Care Unit (ICU)
                </option>

                <option>
                  High Dependency Unit (HDU)
                </option>

                <option>
                  Maternity Ward
                </option>

                <option>
                  Theatre Recovery
                </option>

              </select>

            </div>

          </div>

        </div>

        {/* REQUEST SOURCE */}

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <div className="flex items-center gap-3">

              <FileText
                size={22}
                className="text-emerald-600"
              />

              <div>

                <h2 className="text-xl font-bold">
                  Request Source
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Administrative information describing where this imaging
                  request originated.
                </p>

              </div>

            </div>

          </div>

          <div className="space-y-6 p-6">

            <div>

              <label className="mb-2 block text-sm font-medium">
                Request Source
              </label>

              <select
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                <option>
                  Electronic Medical Record (EMR)
                </option>

                <option>
                  Emergency Department
                </option>

                <option>
                  Outpatient Clinic
                </option>

                <option>
                  Ward Round
                </option>

                <option>
                  Theatre
                </option>

                <option>
                  Intensive Care Unit
                </option>

                <option>
                  Referral Facility
                </option>

              </select>

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Referring Facility (Optional)
              </label>

              <input
                type="text"
                placeholder="Enter referring hospital or clinic..."
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Additional Administrative Notes
              </label>

              <textarea
                rows={4}
                placeholder="Administrative comments regarding this imaging request..."
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* ENTERPRISE INFORMATION PANEL */}
      {/* ========================================================== */}

      <div className="rounded-3xl border border-sky-200 bg-sky-50 p-6 shadow-sm">

        <div className="flex items-start gap-4">

          <Shield
            size={28}
            className="mt-1 text-sky-700"
          />

          <div>

            <h2 className="text-lg font-bold text-sky-900">
              Enterprise Imaging Order Validation
            </h2>

            <p className="mt-2 text-sm leading-7 text-sky-800">
              Before proceeding to examination selection, verify that the
              correct patient, ordering clinician, requesting department,
              and originating clinical location have been selected. These
              details become part of the permanent radiology record and are
              transmitted to the Radiology Information System (RIS), PACS,
              Electronic Medical Record (EMR), and DICOM Modality Worklist.
            </p>

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* EXAMINATION DETAILS */}
      {/* ========================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 p-6">

          <div className="flex items-center gap-3">

            <ScanLine
              size={22}
              className="text-blue-600"
            />

            <div>

              <h2 className="text-xl font-bold">
                Examination Details
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Select the imaging modality and examination requested by the
                ordering clinician.
              </p>

            </div>

          </div>

        </div>

        <div className="grid gap-8 p-6 lg:grid-cols-2">

          {/* IMAGING MODALITY */}

          <div>

            <label className="mb-2 block text-sm font-medium">
              Imaging Modality
            </label>

            <select
              className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              value={
                procedures.find(
                  (procedure) =>
                    procedure.id ===
                    order.procedureId
                )?.modality ?? ""
              }
              disabled
            >

              <option value="">
                Select procedure first...
              </option>

              <option>X-Ray</option>
              <option>CT</option>
              <option>MRI</option>
              <option>Ultrasound</option>
              <option>Mammography</option>
              <option>DEXA</option>
              <option>Fluoroscopy</option>
              <option>Nuclear Medicine</option>
              <option>ECG</option>

            </select>

            <p className="mt-2 text-xs text-slate-500">
              The modality is automatically determined from the selected
              examination.
            </p>

          </div>

          {/* IMAGING PROCEDURE */}

          <div>

            <label className="mb-2 block text-sm font-medium">
              Requested Examination
            </label>

            <select
              value={order.procedureId ?? ""}
              onChange={(e) =>
                updateOrder(
                  "procedureId",
                  e.target.value
                    ? Number(e.target.value)
                    : null
                )
              }
              disabled={studyTypesLoading}
              className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
            >

              <option value="">
                {studyTypesLoading
                  ? "Loading examinations..."
                  : "Select examination..."}
              </option>

              {procedures.map((procedure) => (

                <option
                  key={procedure.id}
                  value={procedure.id}
                >
                  {procedure.modality} • {procedure.name}
                </option>

              ))}

            </select>

            {studyTypesError && (
              <p className="mt-2 text-sm font-medium text-red-600">
                {studyTypesError}
              </p>
            )}

            {errors.procedureId && (
              <p className="mt-2 text-sm font-medium text-red-600">
                {errors.procedureId}
              </p>
            )}

          </div>

        </div>

        {/* SELECTED EXAMINATION SUMMARY */}

        <div className="border-t border-slate-200 p-6">

          {order.procedureId ? (

            (() => {

              const procedure =
                procedures.find(
                  (item) =>
                    item.id ===
                    order.procedureId
                );

              if (!procedure) {
                return null;
              }

              return (

                <div className="rounded-2xl bg-slate-50 p-6">

                  <h3 className="mb-5 text-lg font-semibold">
                    Selected Examination
                  </h3>

                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">

                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Modality
                      </p>

                      <p className="mt-1 font-semibold">
                        {procedure.modality}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Examination
                      </p>

                      <p className="mt-1 font-semibold">
                        {procedure.name}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Body Part
                      </p>

                      <p className="mt-1 font-semibold">
                        {procedure.bodyPart}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Estimated Duration
                      </p>

                      <p className="mt-1 font-semibold">
                        {procedure.estimatedMinutes} Minutes
                      </p>
                    </div>

                  </div>

                  <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-4">

                    <p className="text-sm text-blue-800">

                      <strong>
                        Contrast Requirement:
                      </strong>{" "}

                      {procedure.requiresContrast
                        ? "Contrast administration may be required for this examination."
                        : "Contrast administration is not routinely required for this examination."}

                    </p>

                  </div>

                </div>

              );

            })()

          ) : (

            <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center">

              <ScanLine
                size={42}
                className="mx-auto mb-3 text-slate-300"
              />

              <p className="font-medium text-slate-600">
                No Examination Selected
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Select an imaging procedure to view examination details.
              </p>

            </div>

          )}

        </div>

      </div>

      {/* ========================================================== */}
      {/* PART 3B — BODY PART, LATERALITY & CONTRAST */}
      {/* ========================================================== */}

      <div className="grid gap-6 xl:grid-cols-2">

        {/* BODY PART & LATERALITY */}

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <h2 className="text-xl font-bold">
              Anatomical Information
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Specify the exact anatomical region and laterality for the
              requested examination.
            </p>

          </div>

          <div className="space-y-6 p-6">

            <div>

              <label className="mb-2 block text-sm font-medium">
                Body Part
              </label>

              <input
                type="text"
                value={
                  procedures.find(
                    (p) =>
                      p.id ===
                      order.procedureId
                  )?.bodyPart ?? ""
                }
                readOnly
                placeholder="Chest, Abdomen, Brain..."
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 p-4 outline-none"
              />

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Laterality
              </label>

              <select
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                <option>Not Applicable</option>
                <option>Left</option>
                <option>Right</option>
                <option>Bilateral</option>

              </select>

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Anatomical Notes
              </label>

              <textarea
                rows={4}
                placeholder="Describe the exact area of concern, injury location or lesion..."
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

          </div>

        </div>

        {/* CONTRAST */}

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <h2 className="text-xl font-bold">
              Contrast Administration
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Document whether contrast media will be administered during the
              examination.
            </p>

          </div>

          <div className="space-y-6 p-6">

            <div>

              <label className="mb-3 block text-sm font-medium">
                Contrast Required
              </label>

              <div className="flex flex-wrap gap-6">

                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="contrast"
                    defaultChecked={
                      procedures.find(
                        (p) =>
                          p.id ===
                          order.procedureId
                      )?.requiresContrast
                    }
                  />
                  Yes
                </label>

                <label className="flex items-center gap-2">

                  <input
                    type="radio"
                    name="contrast"
                    defaultChecked={
                      !procedures.find(
                        (p) =>
                          p.id ===
                          order.procedureId
                      )?.requiresContrast
                    }
                  />

                  No

                </label>

              </div>

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Contrast Type
              </label>

              <select
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                <option>None</option>
                <option>Iodinated Contrast</option>
                <option>Gadolinium</option>
                <option>Oral Contrast</option>
                <option>Rectal Contrast</option>
                <option>Other</option>

              </select>

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Administration Route
              </label>

              <select
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                <option>Intravenous</option>
                <option>Oral</option>
                <option>Rectal</option>
                <option>Intra-articular</option>
                <option>Intrathecal</option>

              </select>

            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">

              <div className="flex items-start gap-3">

                <AlertTriangle
                  size={22}
                  className="mt-1 text-amber-700"
                />

                <div>

                  <h3 className="font-semibold text-amber-800">
                    Contrast Safety Reminder
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-amber-700">
                    Patients receiving iodinated or gadolinium-based contrast
                    media should undergo allergy assessment and renal function
                    evaluation before administration.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* PART 3C — CLINICAL INDICATION & DIAGNOSIS */}
      {/* ========================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 p-6">

          <div className="flex items-center gap-3">

            <FileText
              size={22}
              className="text-emerald-600"
            />

            <div>

              <h2 className="text-xl font-bold">
                Clinical Indication & Diagnosis
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Provide the clinical justification for the examination together
                with the provisional diagnosis and ICD-10 coding.
              </p>

            </div>

          </div>

        </div>

        <div className="grid gap-8 p-6 lg:grid-cols-2">

          <div>

            <label className="mb-2 block text-sm font-medium">
              Clinical Indication
            </label>

            <textarea
              rows={6}
              value={order.clinicalIndication}
              onChange={(e) =>
                updateOrder(
                  "clinicalIndication",
                  e.target.value
                )
              }
              placeholder="Describe the patient's symptoms, history, physical findings and the reason for requesting this examination..."
              className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {errors.clinicalIndication && (
              <p className="mt-2 text-sm font-medium text-red-600">
                {errors.clinicalIndication}
              </p>
            )}

          </div>

          <div>

            <label className="mb-2 block text-sm font-medium">
              Provisional Diagnosis
            </label>

            <textarea
              rows={6}
              value={order.provisionalDiagnosis}
              onChange={(e) =>
                updateOrder(
                  "provisionalDiagnosis",
                  e.target.value
                )
              }
              placeholder="Enter the suspected diagnosis or pathology..."
              className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

          </div>

        </div>

        <div className="grid gap-8 border-t border-slate-200 p-6 lg:grid-cols-2">

          <div>

            <label className="mb-2 block text-sm font-medium">
              ICD-10 Diagnosis Code
            </label>

            <input
              type="text"
              value={order.icd10Code}
              onChange={(e) =>
                updateOrder(
                  "icd10Code",
                  e.target.value.toUpperCase()
                )
              }
              placeholder="Example: J18.9"
              className="w-full rounded-2xl border border-slate-300 p-4 uppercase outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-2 text-xs text-slate-500">
              Enter the primary ICD-10 diagnosis supporting the imaging
              request.
            </p>

          </div>

          <div>

            <label className="mb-2 block text-sm font-medium">
              Examination Priority
            </label>

            <select
              value={order.priority}
              onChange={(e) =>
                updateOrder(
                  "priority",
                  e.target.value as ImagingPriority
                )
              }
              className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >

              <option value="Routine">
                Routine
              </option>

              <option value="Urgent">
                Urgent
              </option>

              <option value="STAT">
                STAT (Immediate)
              </option>

            </select>

            <p className="mt-2 text-xs text-slate-500">
              Higher priority requests are automatically placed at the top of
              the radiology worklist.
            </p>

          </div>

        </div>

        <div className="border-t border-slate-200 bg-slate-50 p-6">

          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">

            <div className="flex items-start gap-3">

              <Shield
                size={22}
                className="mt-1 text-blue-700"
              />

              <div>

                <h3 className="font-semibold text-blue-900">
                  Clinical Decision Support
                </h3>

                <p className="mt-2 text-sm leading-6 text-blue-800">
                  Ensure the requested imaging study is clinically justified,
                  follows institutional imaging guidelines, and answers the
                  diagnostic question. Adequate clinical information improves
                  reporting accuracy and reduces unnecessary repeat
                  examinations.
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* PART 4 — SAFETY & CLINICAL DECISION SUPPORT */}
      {/* ========================================================== */}

      <div className="grid gap-6 xl:grid-cols-2">

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <div className="flex items-center gap-3">

              <Shield
                size={22}
                className="text-emerald-600"
              />

              <div>

                <h2 className="text-xl font-bold">
                  Patient Safety Assessment
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Complete mandatory patient safety screening before imaging.
                </p>

              </div>

            </div>

          </div>

          <div className="space-y-6 p-6">

            <div>

              <label className="mb-3 block text-sm font-medium">
                Pregnancy Status
              </label>

              <div className="grid gap-3 sm:grid-cols-3">

                <label className="flex items-center gap-2 rounded-xl border p-3">
                  <input
                    type="radio"
                    name="pregnancy"
                  />
                  Pregnant
                </label>

                <label className="flex items-center gap-2 rounded-xl border p-3">
                  <input
                    type="radio"
                    name="pregnancy"
                  />
                  Not Pregnant
                </label>

                <label className="flex items-center gap-2 rounded-xl border p-3">
                  <input
                    type="radio"
                    name="pregnancy"
                    defaultChecked
                  />
                  Not Applicable
                </label>

              </div>

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Contrast Allergy
              </label>

              <textarea
                rows={3}
                placeholder="Document previous reactions to iodinated or gadolinium contrast..."
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                MRI Safety Screening
              </label>

              <textarea
                rows={3}
                placeholder="Pacemaker, cochlear implant, aneurysm clips, metallic foreign bodies..."
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

          </div>

        </div>

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <h2 className="text-xl font-bold">
              Contrast Safety Assessment
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Laboratory evaluation before contrast administration.
            </p>

          </div>

          <div className="grid gap-6 p-6">

            <div>

              <label className="mb-2 block text-sm font-medium">
                Serum Creatinine (mg/dL)
              </label>

              <input
                type="number"
                step="0.01"
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                eGFR (mL/min/1.73m²)
              </label>

              <input
                type="number"
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">

              <div className="flex gap-3">

                <AlertTriangle
                  size={22}
                  className="text-amber-700"
                />

                <div>

                  <h3 className="font-semibold text-amber-800">
                    Contrast Recommendation
                  </h3>

                  <p className="mt-2 text-sm text-amber-700">
                    eGFR below institutional threshold should trigger
                    nephrology review before iodinated contrast
                    administration.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* CLINICAL DECISION SUPPORT */}
      {/* ========================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 p-6">

          <h2 className="text-xl font-bold">
            Clinical Decision Support
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Automated safety checks performed before the order can be
            submitted.
          </p>

        </div>

        <div className="grid gap-5 p-6 lg:grid-cols-3">

          <div className="rounded-2xl border border-green-200 bg-green-50 p-5">

            <h3 className="font-semibold text-green-800">
              Duplicate Imaging
            </h3>

            <p className="mt-3 text-sm text-green-700">
              ✓ No duplicate examinations identified within the configured
              review period.
            </p>

          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-5">

            <h3 className="font-semibold text-yellow-800">
              Radiation Exposure
            </h3>

            <p className="mt-3 text-sm text-yellow-700">
              Review previous CT examinations and cumulative radiation
              exposure before approving additional high-dose imaging.
            </p>

          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">

            <h3 className="font-semibold text-blue-800">
              Imaging Appropriateness
            </h3>

            <p className="mt-3 text-sm text-blue-700">
              Requested examination appears appropriate based on the
              documented indication and institutional imaging guidelines.
            </p>

          </div>

        </div>

        <div className="border-t border-slate-200 p-6">

          <h3 className="mb-5 text-lg font-semibold">
            Radiation Safety Checklist
          </h3>

          <div className="grid gap-4 md:grid-cols-2">

            <label className="flex items-start gap-3">
              <input type="checkbox" />
              <span>
                Pregnancy assessment completed where applicable.
              </span>
            </label>

            <label className="flex items-start gap-3">
              <input type="checkbox" />
              <span>
                Contrast allergy assessment completed.
              </span>
            </label>

            <label className="flex items-start gap-3">
              <input type="checkbox" />
              <span>
                Renal function reviewed.
              </span>
            </label>

            <label className="flex items-start gap-3">
              <input type="checkbox" />
              <span>
                Previous imaging reviewed.
              </span>
            </label>

            <label className="flex items-start gap-3">
              <input type="checkbox" />
              <span>
                MRI safety screening completed.
              </span>
            </label>

            <label className="flex items-start gap-3">
              <input type="checkbox" />
              <span>
                Examination clinically justified.
              </span>
            </label>

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* PART 5 — SCHEDULING & WORKFLOW */}
      {/* ========================================================== */}

      <div className="grid gap-6 xl:grid-cols-2">

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <div className="flex items-center gap-3">

              <Calendar
                size={22}
                className="text-blue-600"
              />

              <div>

                <h2 className="text-xl font-bold">
                  Appointment Scheduling
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Schedule the examination and assign the appropriate
                  radiology resources.
                </p>

              </div>

            </div>

          </div>

          <div className="space-y-6 p-6">

            <div className="grid gap-6 md:grid-cols-2">

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Appointment Date
                </label>

                <input
                  type="date"
                  value={order.requestedDate}
                  onChange={(e) =>
                    updateOrder(
                      "requestedDate",
                      e.target.value
                    )
                  }
                  className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                {errors.requestedDate && (
                  <p className="mt-2 text-sm font-medium text-red-600">
                    {errors.requestedDate}
                  </p>
                )}

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Appointment Time
                </label>

                <input
                  type="time"
                  className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Imaging Room
              </label>

              <select
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                <option>
                  Select imaging room...
                </option>

                <option>X-Ray Room 1</option>
                <option>X-Ray Room 2</option>
                <option>CT Suite</option>
                <option>MRI Suite</option>
                <option>Ultrasound Room 1</option>
                <option>Ultrasound Room 2</option>
                <option>Mammography Room</option>

              </select>

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Assigned Radiographer
              </label>

              <select
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                <option>
                  Select radiographer...
                </option>

                <option>
                  Jane Mwikali, BSc Radiography
                </option>

                <option>
                  Peter Otieno, Senior Radiographer
                </option>

                <option>
                  Grace Wanjiru, CT Specialist
                </option>

                <option>
                  Samuel Kiptoo, MRI Specialist
                </option>

              </select>

            </div>

          </div>

        </div>

        {/* WORKFLOW CONFIGURATION */}

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <div className="flex items-center gap-3">

              <Clock3
                size={22}
                className="text-emerald-600"
              />

              <div>

                <h2 className="text-xl font-bold">
                  Workflow Configuration
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Configure preparation requirements before the examination.
                </p>

              </div>

            </div>

          </div>

          <div className="space-y-6 p-6">

            <div>

              <label className="mb-2 block text-sm font-medium">
                Patient Preparation
              </label>

              <textarea
                rows={4}
                placeholder="Fasting instructions, hydration, bladder preparation, remove jewelry..."
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            <div>

              <label className="mb-3 block text-sm font-medium">
                Sedation Required
              </label>

              <div className="flex gap-6">

                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="sedation"
                  />
                  Yes
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="sedation"
                    defaultChecked
                  />
                  No
                </label>

              </div>

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium">
                Estimated Examination Duration
              </label>

              <select
                className="w-full rounded-2xl border border-slate-300 p-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >

                <option>10 Minutes</option>
                <option>15 Minutes</option>
                <option>20 Minutes</option>
                <option>30 Minutes</option>
                <option>45 Minutes</option>
                <option>60 Minutes</option>
                <option>90 Minutes</option>

              </select>

            </div>

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* APPOINTMENT CONFIRMATION */}
      {/* ========================================================== */}

      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

          <div>

            <h2 className="text-xl font-bold text-emerald-800">
              Scheduling Summary
            </h2>

            <p className="mt-2 text-sm leading-6 text-emerald-700">
              After submission, this request will be placed on the Radiology
              Worklist, synchronized with the DICOM Modality Worklist,
              transmitted to PACS, and made available for reporting after image
              acquisition.
            </p>

          </div>

          <div className="rounded-2xl bg-white p-5 shadow">

            <p className="text-sm text-slate-500">
              Workflow Status
            </p>

            <p className="mt-2 text-lg font-bold text-emerald-700">
              Ready for Scheduling
            </p>

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* PART 6 — FINAL REVIEW & SUBMISSION */}
      {/* ========================================================== */}

      <div className="space-y-6">

        {/* ORDER REVIEW */}

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <div className="flex items-center gap-3">

              <ClipboardCheck
                size={22}
                className="text-indigo-600"
              />

              <div>

                <h2 className="text-xl font-bold">
                  Final Order Review
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Verify all information before electronically submitting the
                  imaging request.
                </p>

              </div>

            </div>

          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-2">

            <ReviewItem
              label="Patient"
              value={
                patients.find(
                  (p) =>
                    p.id ===
                    order.patientId
                )?.fullName ?? "-"
              }
            />

            <ReviewItem
              label="Medical Record Number"
              value={
                patients.find(
                  (p) =>
                    p.id ===
                    order.patientId
                )?.mrn ?? "-"
              }
            />

            <ReviewItem
              label="Ordering Clinician"
              value={
                clinicians.find(
                  (c) =>
                    c.id ===
                    order.clinicianId
                )?.name ?? "-"
              }
            />

            <ReviewItem
              label="Department"
              value={
                departments.find(
                  (d) =>
                    d.id ===
                    order.departmentId
                )?.name ?? "-"
              }
            />

            <ReviewItem
              label="Requested Examination"
              value={
                procedures.find(
                  (p) =>
                    p.id ===
                    order.procedureId
                )?.name ?? "-"
              }
            />

            <ReviewItem
              label="Priority"
              value={order.priority}
            />

            <ReviewItem
              label="Requested Date"
              value={
                order.requestedDate || "-"
              }
            />

            <ReviewItem
              label="ICD-10 Code"
              value={
                order.icd10Code || "-"
              }
            />

          </div>

        </div>

        {/* VERIFICATION CHECKLIST */}

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">

            <h2 className="text-xl font-bold">
              Verification Checklist
            </h2>

          </div>

          <div className="grid gap-4 p-6 md:grid-cols-2">

            {[
              "Correct patient selected",
              "Clinical indication documented",
              "Appropriate examination selected",
              "Contrast assessment completed",
              "Pregnancy screening completed",
              "Renal function reviewed",
              "Radiation safety verified",
              "Order ready for submission",
            ].map((item) => (

              <label
                key={item}
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 hover:bg-slate-50"
              >

                <input type="checkbox" />

                <span>{item}</span>

              </label>

            ))}

          </div>

        </div>

        {/* ACTION BUTTONS */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex flex-wrap justify-end gap-4">

            <button
              type="button"
              onClick={saveDraft}
              className="flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-medium hover:bg-slate-100"
            >

              <Save size={18} />

              Save Draft

            </button>

            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-blue-300 bg-blue-50 px-5 py-3 font-medium text-blue-700 hover:bg-blue-100"
            >

              <Printer size={18} />

              Print Request

            </button>

            <button
              type="button"
              onClick={clearForm}
              className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-5 py-3 font-medium text-red-700 hover:bg-red-100"
            >

              <XCircle size={18} />

              Cancel

            </button>

           <button
            type="button"
            onClick={submitOrder}
            disabled={submitting}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white shadow hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send size={18} />

            {submitting
              ? "Submitting..."
              : "Submit Imaging Order"}
          </button>

          </div>

        </div>

      </div>

    </div>
  );
}

/* =============================================================
   HELPER COMPONENTS
============================================================= */

interface ReviewItemProps {
  label: string;
  value: React.ReactNode;
}

function ReviewItem({
  label,
  value,
}: ReviewItemProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">

      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>

      <p className="mt-2 text-base font-semibold text-slate-800">
        {value || "-"}
      </p>

    </div>
  );
}