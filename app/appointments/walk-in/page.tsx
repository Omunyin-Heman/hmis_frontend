"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  UserPlus,
  Loader2,
} from "lucide-react";

import { getDepartments, getStaff } from "@/app/lib/api";
import { useAppointments } from "@/app/lib/hooks/useAppointments";

interface Staff {
  id: number;
  user: number;
  staff_id: string;
  role: string;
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
  reason: "",
  priority: "routine",
  payment_status: "pending",
};

export default function WalkInPage() {
  const router = useRouter();

  const { create } = useAppointments();

  const [form, setForm] = useState<FormState>(initialForm);

  const [staff, setStaff] = useState<Staff[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadOptions() {
      try {
        setLoadingOptions(true);
        setError(null);

        const [staffResponse, departmentResponse] =
          await Promise.all([
            getStaff(),
            getDepartments(),
          ]);

        setStaff(
          staffResponse.results ??
            staffResponse ??
            []
        );

        setDepartments(
          departmentResponse.results ??
            departmentResponse ??
            []
        );
      } catch (err) {
        console.error(err);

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

  const providers = staff.filter(
    (member) =>
      member.is_active &&
      ["DOCTOR", "NUTRITIONIST"].includes(member.role)
  );

  function updateField(
    field: keyof FormState,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function setCurrentDateTime() {
    const now = new Date();

    const date = now.toISOString().split("T")[0];

    const time = now.toTimeString().slice(0, 5);

    setForm((current) => ({
      ...current,
      appointment_date: date,
      appointment_time: time,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError(null);

    if (!form.patient.trim()) {
      setError("Patient ID is required.");
      return;
    }

    if (!form.appointment_date) {
      setError("Appointment date is required.");
      return;
    }

    if (!form.appointment_time) {
      setError("Appointment time is required.");
      return;
    }

    if (!form.reason.trim()) {
      setError("Reason for visit is required.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        patient: Number(form.patient),

        provider: form.provider
          ? Number(form.provider)
          : null,

        department: form.department
          ? Number(form.department)
          : null,

        appointment_type: form.appointment_type,

        appointment_date: form.appointment_date,

        appointment_time: form.appointment_time,

        duration: Number(form.duration) || 30,

        clinic_room: form.clinic_room,

        source: "walk_in",

        reason: form.reason,

        priority: form.priority,

        payment_status: form.payment_status,
      };

      const created = await create(payload);

      router.push(
        `/appointments?created=${created.id}`
      );
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to register walk-in patient."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loadingOptions) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2
            className="animate-spin"
            size={22}
          />
          Loading registration options...
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => router.push("/appointments")}
          className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <div className="flex items-center gap-3">
            <UserPlus
              className="text-emerald-600"
              size={28}
            />

            <h1 className="text-2xl font-bold text-slate-900">
              Walk-In Registration
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Register a patient arriving without a prior appointment.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200 bg-white shadow-sm"
      >

        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Patient & Provider
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Enter the patient and assign a clinical provider.
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-2">

            <Field
              label="Patient ID"
              required
              type="number"
              value={form.patient}
              onChange={(value) =>
                updateField("patient", value)
              }
              placeholder="Enter patient ID"
            />

            <SelectField
              label="Provider"
              value={form.provider}
              onChange={(value) =>
                updateField("provider", value)
              }
            >
              <option value="">
                Unassigned
              </option>

              {providers.map((provider) => (
                <option
                  key={provider.id}
                  value={provider.user}
                >
                  {provider.staff_id} — {provider.role}
                </option>
              ))}
            </SelectField>

            <SelectField
              label="Department"
              value={form.department}
              onChange={(value) =>
                updateField("department", value)
              }
            >
              <option value="">
                Select department
              </option>

              {departments.map((department) => (
                <option
                  key={department.id}
                  value={department.id}
                >
                  {department.name}
                </option>
              ))}
            </SelectField>

            <Field
              label="Clinic Room"
              value={form.clinic_room}
              onChange={(value) =>
                updateField("clinic_room", value)
              }
              placeholder="e.g. Room 3"
            />

          </div>
        </div>

        <div className="border-b border-slate-200 p-6">

          <h2 className="text-lg font-bold text-slate-900">
            Visit Details
          </h2>

          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            <SelectField
              label="Appointment Type"
              value={form.appointment_type}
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
              label="Visit Date"
              required
              type="date"
              value={form.appointment_date}
              onChange={(value) =>
                updateField(
                  "appointment_date",
                  value
                )
              }
            />

            <Field
              label="Visit Time"
              required
              type="time"
              value={form.appointment_time}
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
                updateField("duration", value)
              }
              min="1"
            />

            <SelectField
              label="Priority"
              value={form.priority}
              onChange={(value) =>
                updateField("priority", value)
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
              value={form.payment_status}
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

          <div className="mt-6">
            <label className="block text-sm font-semibold text-slate-700">
              Reason for Visit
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

          <button
            type="button"
            onClick={setCurrentDateTime}
            className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Use Current Date & Time
          </button>

        </div>

        <div className="flex flex-col-reverse gap-3 bg-slate-50 p-6 sm:flex-row sm:justify-end">

          <button
            type="button"
            onClick={() =>
              router.push("/appointments")
            }
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving && (
              <Loader2
                size={18}
                className="animate-spin"
              />
            )}

            {saving
              ? "Registering..."
              : "Register Walk-In"}
          </button>

        </div>

      </form>
    </div>
  );
}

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
  onChange: (value: string) => void;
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
          onChange(event.target.value)
        }
        placeholder={placeholder}
        required={required}
        min={min}
        className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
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
          onChange(event.target.value)
        }
        className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        {children}
      </select>
    </div>
  );
}