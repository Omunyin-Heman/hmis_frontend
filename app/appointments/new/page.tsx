"use client";

import {
  Suspense,
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarPlus,
  Loader2,
  Search,
  User,
  X,
} from "lucide-react";

import {
  getDepartments,
  getStaff,
  getPatients,
} from "@/app/lib/api";

import type { Patient } from "@/app/types/patient";
import { useAppointments } from "@/app/lib/hooks/useAppointments";

interface Staff {
  id: number;
  user: number;
  staff_id: string;
  role: string;
  specialty?: string | null;
  department: number | null;
  phone?: string | null;
  is_active: boolean;
}

interface Department {
  id: number;
  name: string;
  description?: string | null;
}

interface FormState {
  patient: string;
  provider: string;
  department: string;
  appointment_type: string;
  appointment_date: string;
  appointment_time: string;
  duration: string;
  clinic_room: string;
  source: string;
  reason: string;
  priority: string;
  payment_status: string;
}

const initialForm: FormState = {
  patient: "",
  provider: "",
  department: "",
  appointment_type: "consultation",
  appointment_date: "",
  appointment_time: "",
  duration: "30",
  clinic_room: "",
  source: "walk_in",
  reason: "",
  priority: "routine",
  payment_status: "pending",
};

function NewAppointmentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientIdFromUrl = searchParams.get("patient");

  const { create } = useAppointments();

  const [form, setForm] =
    useState<FormState>(initialForm);

  const [staff, setStaff] =
    useState<Staff[]>([]);

  const [departments, setDepartments] =
    useState<Department[]>([]);

  const [patients, setPatients] =
    useState<Patient[]>([]);

  const [patientSearch, setPatientSearch] =
    useState("");

  const [selectedPatient, setSelectedPatient] =
    useState<Patient | null>(null);

  const [showPatientResults, setShowPatientResults] =
    useState(false);

  const [loadingOptions, setLoadingOptions] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  /* ==========================================================
     LOAD PROVIDERS, DEPARTMENTS AND PATIENTS
  ========================================================== */

  useEffect(() => {
    async function loadOptions() {
      try {
        setLoadingOptions(true);
        setError(null);

        const [
          staffResponse,
          departmentResponse,
          patientResponse,
        ] = await Promise.all([
          getStaff(),
          getDepartments(),
          getPatients(),
        ]);

        setStaff(
          staffResponse?.results ??
            staffResponse ??
            []
        );

        setDepartments(
          departmentResponse?.results ??
            departmentResponse ??
            []
        );

        setPatients(
          patientResponse?.results ??
            patientResponse ??
            []
        );
      } catch (err) {
        console.error(
          "Unable to load appointment options:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load appointment options."
        );
      } finally {
        setLoadingOptions(false);
      }
    }

    loadOptions();
  }, []);

  /* ==========================================================
     PROVIDERS
  ========================================================== */

  const providers = useMemo(() => {
    return staff.filter((member) => member.is_active);
  }, [staff]);

  /* ==========================================================
   PRESELECT PATIENT FROM URL
========================================================== */

useEffect(() => {
  if (!patientIdFromUrl || patients.length === 0) return;

  const patient = patients.find(
    (item) => item.id === Number(patientIdFromUrl)
  );

  if (patient) {
    handlePatientSelect(patient);
  }
}, [patientIdFromUrl, patients]);

  /* ==========================================================
     FILTER PATIENTS
  ========================================================== */

  const filteredPatients = useMemo(() => {
    const query =
      patientSearch.trim().toLowerCase();

    if (!query) {
      return patients.slice(0, 10);
    }

    return patients
      .filter((patient) => {
        const searchableText = [
          patient.patient_number,
          patient.first_name,
          patient.middle_name,
          patient.last_name,
          patient.national_id,
          patient.phone,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(query);
      })
      .slice(0, 10);
  }, [patients, patientSearch]);

  /* ==========================================================
     UPDATE FORM
  ========================================================== */

  function updateField(
    field: keyof FormState,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  /* ==========================================================
     SELECT PATIENT
  ========================================================== */

  function handlePatientSelect(
    patient: Patient
  ) {
    setSelectedPatient(patient);

    setPatientSearch(
      [
        patient.patient_number,
        patient.first_name,
        patient.middle_name,
        patient.last_name,
      ]
        .filter(Boolean)
        .join(" ")
    );

    updateField(
      "patient",
      String(patient.id)
    );

    setShowPatientResults(false);
    setError(null);
  }

  /* ==========================================================
     CLEAR PATIENT
  ========================================================== */

  function clearPatient() {
    setSelectedPatient(null);
    setPatientSearch("");

    updateField("patient", "");

    setShowPatientResults(true);
  }

  /* ==========================================================
     SUBMIT
  ========================================================== */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError(null);

    /* --------------------------------------------------------
       PATIENT VALIDATION
    -------------------------------------------------------- */

    if (!selectedPatient) {
      setError(
        "Please search for and select a valid patient."
      );
      return;
    }

    if (!form.patient) {
      setError(
        "A valid patient must be selected."
      );
      return;
    }

    /* --------------------------------------------------------
       DATE VALIDATION
    -------------------------------------------------------- */

    if (!form.appointment_date) {
      setError(
        "Appointment date is required."
      );
      return;
    }

    /* --------------------------------------------------------
       TIME VALIDATION
    -------------------------------------------------------- */

    if (!form.appointment_time) {
      setError(
        "Appointment time is required."
      );
      return;
    }

    /* --------------------------------------------------------
       REASON VALIDATION
    -------------------------------------------------------- */

    if (!form.reason.trim()) {
      setError(
        "Reason for appointment is required."
      );
      return;
    }

    try {
      setSaving(true);

      /*
       * IMPORTANT:
       *
       * patient must be the DATABASE PATIENT ID.
       *
       * For example:
       * Rodah Kwamboka = patient ID 1
       * Kevin Ekisa    = patient ID 2
       * Heman Omunyin  = patient ID 3
       */

      const payload = {
        patient: selectedPatient.id,

        provider: form.provider
          ? Number(form.provider)
          : null,

        department: form.department
          ? Number(form.department)
          : null,

        appointment_type:
          form.appointment_type,

        appointment_date:
          form.appointment_date,

        appointment_time:
          form.appointment_time,

        duration:
          Number(form.duration) || 30,

        clinic_room:
          form.clinic_room.trim(),

        source:
          form.source,

        reason:
          form.reason.trim(),

        priority:
          form.priority,

        payment_status:
          form.payment_status,
      };

      console.log(
        "Creating appointment with payload:",
        payload
      );

      const created =
        await create(payload);

      console.log(
        "Appointment created:",
        created
      );

      router.push(
        `/appointments?created=${created.id}`
      );
    } catch (err) {
      console.error(
        "CREATE APPOINTMENT ERROR:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to create appointment."
      );
    } finally {
      setSaving(false);
    }
  }

  /* ==========================================================
     LOADING
  ========================================================== */

  if (loadingOptions) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2
            className="animate-spin"
            size={22}
          />

          Loading appointment options...
        </div>
      </div>
    );
  }

  /* ==========================================================
     PAGE
  ========================================================== */

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <div className="flex items-center gap-4">

          <button
            type="button"
            onClick={() =>
              router.push("/appointments")
            }
            className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <div className="flex items-center gap-3">

              <CalendarPlus
                className="text-blue-600"
                size={28}
              />

              <h1 className="text-2xl font-bold text-slate-900">
                New Appointment
              </h1>

            </div>

            <p className="mt-1 text-sm text-slate-500">
              Schedule a new patient appointment.
            </p>
          </div>

        </div>

      </div>

      {/* ======================================================
          ERROR
      ====================================================== */}

      {error && (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">

          <div>
            <strong className="font-semibold">
              Unable to create appointment:
            </strong>

            <div className="mt-1">
              {error}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setError(null)
            }
            className="text-red-500 hover:text-red-700"
          >
            <X size={18} />
          </button>

        </div>
      )}

      {/* ======================================================
          FORM
      ====================================================== */}

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200 bg-white shadow-sm"
      >

        {/* ====================================================
            PATIENT & PROVIDER
        ==================================================== */}

        <div className="border-b border-slate-200 p-6">

          <h2 className="text-lg font-bold text-slate-900">
            Patient & Provider
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Search and select the patient, then assign the
            clinical provider.
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-2">

            {/* ==================================================
                PATIENT SEARCH
            ================================================== */}

            <div className="relative">

              <label className="block text-sm font-semibold text-slate-700">
                Patient
                <span className="ml-1 text-red-500">
                  *
                </span>
              </label>

              <div className="relative mt-2">

                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={patientSearch}
                  onChange={(event) => {
                    setPatientSearch(
                      event.target.value
                    );

                    setSelectedPatient(null);

                    updateField(
                      "patient",
                      ""
                    );

                    setShowPatientResults(true);
                  }}
                  onFocus={() =>
                    setShowPatientResults(true)
                  }
                  placeholder="Search patient number, name or ID..."
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-10 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                {patientSearch && (
                  <button
                    type="button"
                    onClick={clearPatient}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X size={18} />
                  </button>
                )}

              </div>

              {/* =================================================
                  SEARCH RESULTS
              ================================================= */}

              {showPatientResults && (
                <>

                  {filteredPatients.length > 0 ? (
                    <div className="absolute left-0 right-0 z-30 mt-2 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">

                      {filteredPatients.map(
                        (patient) => (
                          <button
                            key={patient.id}
                            type="button"
                            onClick={() =>
                              handlePatientSelect(
                                patient
                              )
                            }
                            className="flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-blue-50"
                          >

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                              <User size={18} />
                            </div>

                            <div className="min-w-0 flex-1">

                              <div className="font-semibold text-slate-900">
                                {patient.first_name}{" "}
                                {patient.middle_name
                                  ? `${patient.middle_name} `
                                  : ""}
                                {patient.last_name}
                              </div>

                              <div className="mt-0.5 text-xs text-slate-500">

                                {patient.patient_number ||
                                  `PT${String(
                                    patient.id
                                  ).padStart(
                                    6,
                                    "0"
                                  )}`}
                                {patient.national_id && (<>{" - "}ID: {patient.national_id}</>)}

                                  </div>
                                  </div>
                                </button>
                              )
                            )}
                          </div>
                  ) : (
                    <div className="absolute left-0 right-0 z-30 mt-2 rounded-xl border border-slate-200 bg-white p-5 text-center shadow-xl">

                      <User
                        size={24}
                        className="mx-auto text-slate-300"
                      />

                      <p className="mt-2 text-sm font-semibold text-slate-700">
                        No patients found
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Try searching by patient number,
                        name or national ID.
                      </p>

                    </div>
                  )}

                </>
              )}

              {/* =================================================
                  SELECTED PATIENT
              ================================================= */}

              {selectedPatient && (
                <div className="mt-3 rounded-xl border border-green-200 bg-green-50 p-4">

                  <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-700">
                      <User size={18} />
                    </div>

                    <div className="flex-1">

                      <div className="text-sm font-bold text-green-900">
                        {selectedPatient.first_name}{" "}
                        {selectedPatient.middle_name
                          ? `${selectedPatient.middle_name} `
                          : ""}
                        {selectedPatient.last_name}
                      </div>

                      <div className="text-xs text-green-700">
                        {selectedPatient.patient_number ||
                          `PT${String(
                            selectedPatient.id
                          ).padStart(6, "0")}`}
                        {" - "}
                        Database ID:{" "}
                        {selectedPatient.id}
                      </div>

                    </div>

                    <button
                      type="button"
                      onClick={clearPatient}
                      className="rounded-lg p-2 text-green-700 hover:bg-green-100"
                    >
                      <X size={18} />
                    </button>

                  </div>

                </div>
              )}

            </div>

            {/* ==================================================
                PROVIDER
            ================================================== */}

            <SelectField
              label="Provider"
              value={form.provider}
              onChange={(value) =>
                updateField(
                  "provider",
                  value
                )
              }
            >
              <option value="">
                Unassigned
              </option>

              {providers.map(
                (provider) => (
                  <option
                    key={provider.id}
                    value={provider.user}
                  >
                    {provider.staff_id} - {provider.role === "ORTHOPAEDIC_TRAUMA" ? "Orthopaedic & Trauma" : provider.role.charAt(0).toUpperCase() + provider.role.slice(1).toLowerCase()}{provider.specialty ? ` - ${provider.specialty}` : ""}

                  </option>
                )
              )}
            </SelectField>

            {/* ==================================================
                DEPARTMENT
            ================================================== */}

            <SelectField
              label="Department"
              value={form.department}
              onChange={(value) =>
                updateField(
                  "department",
                  value
                )
              }
            >
              <option value="">
                Select department
              </option>

              {departments.map(
                (department) => (
                  <option
                    key={department.id}
                    value={department.id}
                  >
                    {department.name}
                  </option>
                )
              )}
            </SelectField>

            {/* ==================================================
                ROOM
            ================================================== */}

            <Field
              label="Clinic Room"
              value={form.clinic_room}
              onChange={(value) =>
                updateField(
                  "clinic_room",
                  value
                )
              }
              placeholder="e.g. Room 3"
            />

          </div>
        </div>

        {/* ======================================================
            APPOINTMENT DETAILS
        ====================================================== */}

        <div className="border-b border-slate-200 p-6">

          <h2 className="text-lg font-bold text-slate-900">
            Appointment Details
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Configure the appointment schedule and priority.
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            <SelectField
              label="Appointment Type"
              value={
                form.appointment_type
              }
              onChange={(value) =>
                updateField(
                  "appointment_type",
                  value
                )
              }
            >
              <option value="consultation">
                Consultation
              </option>

              <option value="follow_up">
                Follow Up
              </option>

              <option value="review">
                Review
              </option>

              <option value="procedure">
                Procedure
              </option>

              <option value="telemedicine">
                Telemedicine
              </option>

              <option value="vaccination">
                Vaccination
              </option>

              <option value="laboratory">
                Laboratory
              </option>

              <option value="radiology">
                Radiology
              </option>

              <option value="physiotherapy">
                Physiotherapy
              </option>

            </SelectField>

            <Field
              label="Appointment Date"
              required
              type="date"
              value={
                form.appointment_date
              }
              onChange={(value) =>
                updateField(
                  "appointment_date",
                  value
                )
              }
            />

            <Field
              label="Appointment Time"
              required
              type="time"
              value={
                form.appointment_time
              }
              onChange={(value) =>
                updateField(
                  "appointment_time",
                  value
                )
              }
            />

            <Field
              label="Duration (minutes)"
              type="number"
              value={form.duration}
              onChange={(value) =>
                updateField(
                  "duration",
                  value
                )
              }
              min="1"
            />

            <SelectField
              label="Source"
              value={form.source}
              onChange={(value) =>
                updateField(
                  "source",
                  value
                )
              }
            >
              <option value="walk_in">
                Walk In
              </option>

              <option value="online">
                Online
              </option>

              <option value="referral">
                Referral
              </option>

              <option value="emergency">
                Emergency
              </option>
            </SelectField>

            <SelectField
              label="Priority"
              value={form.priority}
              onChange={(value) =>
                updateField(
                  "priority",
                  value
                )
              }
            >
              <option value="routine">
                Routine
              </option>

              <option value="urgent">
                Urgent
              </option>

              <option value="emergency">
                Emergency
              </option>
            </SelectField>

            <SelectField
              label="Payment Status"
              value={
                form.payment_status
              }
              onChange={(value) =>
                updateField(
                  "payment_status",
                  value
                )
              }
            >
              <option value="pending">
                Pending
              </option>

              <option value="paid">
                Paid
              </option>

              <option value="waived">
                Waived
              </option>

              <option value="insurance">
                Insurance
              </option>
            </SelectField>

          </div>

          {/* ====================================================
              REASON
          ==================================================== */}

          <div className="mt-6">

            <label className="block text-sm font-semibold text-slate-700">

              Reason for Appointment

              <span className="ml-1 text-red-500">
                *
              </span>

            </label>

            <textarea
              value={form.reason}
              onChange={(event) =>
                updateField(
                  "reason",
                  event.target.value
                )
              }
              rows={4}
              placeholder="Enter reason for visit..."
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

          </div>

        </div>

        {/* ======================================================
            ACTIONS
        ====================================================== */}

        <div className="flex flex-col-reverse gap-3 bg-slate-50 p-6 sm:flex-row sm:justify-end">

          <button
            type="button"
            onClick={() =>
              router.push(
                "/appointments"
              )
            }
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              saving ||
              !selectedPatient
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >

            {saving && (
              <Loader2
                size={18}
                className="animate-spin"
              />
            )}

            {saving
              ? "Creating Appointment..."
              : "Create Appointment"}

          </button>

        </div>

      </form>

    </div>
  );
}

export default function NewAppointmentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center text-slate-600">
          Loading appointment form...
        </div>
      }
    >
      <NewAppointmentContent />
    </Suspense>
  );
}

/* ==========================================================
   FIELD
========================================================== */

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required = false,
  min,
}: {
  label: string;
  value: string;
  onChange: (
    value: string
  ) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  min?: string;
}) {
  return (
    <div>

      <label className="block text-sm font-semibold text-slate-700">

        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}

      </label>

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value
          )
        }
        placeholder={placeholder}
        required={required}
        min={min}
        className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

    </div>
  );
}

/* ==========================================================
   SELECT
========================================================== */

function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (
    value: string
  ) => void;
  children: React.ReactNode;
}) {
  return (
    <div>

      <label className="block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <select
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value
          )
        }
        className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        {children}
      </select>

    </div>
  );
}
