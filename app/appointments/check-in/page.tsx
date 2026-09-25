"use client";

import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAppointments } from "@/app/lib/hooks/useAppointments";

export default function AppointmentCheckInPage() {
  const router = useRouter();

  const {
    appointments,
    loading,
    error,
    checkIn,
  } = useAppointments();

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2
            size={22}
            className="animate-spin"
          />
          Loading appointments...
        </div>
      </div>
    );
  }

  const checkInPatients = appointments.filter(
    (appointment) =>
      appointment.status === "scheduled" ||
      appointment.status === "confirmed"
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      <div className="flex items-center gap-4">

        <button
          type="button"
          onClick={() => router.push("/appointments")}
          className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600 transition hover:bg-slate-50"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Patient Check-In
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Check in arriving patients for today's appointments.
          </p>
        </div>

      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Patients Awaiting Check-In
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {checkInPatients.length} appointments available.
          </p>
        </div>

        {checkInPatients.length === 0 ? (
          <div className="flex min-h-[300px] items-center justify-center text-sm text-slate-500">
            No patients are currently waiting for check-in.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">

            {checkInPatients.map((appointment) => (
              <div
                key={appointment.id}
                className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between"
              >

                <div>
                  <h3 className="font-semibold text-slate-900">
                    {appointment.patient_name ||
                      "Unknown Patient"}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Appointment:{" "}
                    {appointment.appointment_time}
                  </p>

                  <p className="text-sm text-slate-500">
                    Department:{" "}
                    {appointment.department_name ||
                      "General"}
                  </p>

                  <p className="text-sm text-slate-500">
                    Provider:{" "}
                    {appointment.provider_name ||
                      "Unassigned"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => checkIn(appointment.id)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  <CheckCircle2 size={18} />
                  Check In
                </button>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}