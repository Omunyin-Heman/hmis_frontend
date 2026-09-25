"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { getAppointment } from "@/app/lib/api";
import RadiologyWorkspace from "@/app/encounters/[id]/components/RadiologyWorkspace";

function RadiologyOrderFromAppointment() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointment");

  const [appointment, setAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadAppointment() {
      if (!appointmentId) {
        setError("Appointment ID is missing.");
        setLoading(false);
        return;
      }

      const id = Number(appointmentId);

      if (!Number.isInteger(id) || id <= 0) {
        setError("Invalid appointment ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await getAppointment(id);

        if (!response) {
          throw new Error("Appointment was not found.");
        }

        if (!response.patient) {
          throw new Error(
            "This appointment does not have a patient linked to it."
          );
        }

        if (!response.encounter_id) {
          throw new Error(
            "This appointment does not have an encounter yet. Start the consultation first, then open Radiology again."
          );
        }

        setAppointment(response);
      } catch (err) {
        console.error("Failed to load appointment for Radiology:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load the appointment."
        );
      } finally {
        setLoading(false);
      }
    }

    loadAppointment();
  }, [appointmentId]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center p-10">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          <p className="text-sm font-medium text-slate-600">
            Loading appointment...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="text-xl font-bold text-red-700">
            Unable to Open Radiology Order
          </h1>

          <p className="mt-3 text-sm text-red-600">
            {error}
          </p>

          {appointmentId && (
            <p className="mt-3 text-xs text-red-500">
              Appointment ID: {appointmentId}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Radiology Order
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Create a radiology order linked to the current appointment and
          clinical encounter.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs font-medium uppercase text-slate-500">
              Appointment
            </p>
            <p className="mt-1 font-semibold text-slate-900">
              #{appointment.id}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs font-medium uppercase text-slate-500">
              Patient
            </p>
            <p className="mt-1 font-semibold text-slate-900">
              {appointment.patient_name || `Patient #${appointment.patient}`}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs font-medium uppercase text-slate-500">
              Encounter
            </p>
            <p className="mt-1 font-semibold text-slate-900">
              #{appointment.encounter_id}
            </p>
          </div>
        </div>
      </div>

      <RadiologyWorkspace
        patientId={Number(appointment.patient)}
        encounterId={Number(appointment.encounter_id)}
      />
    </div>
  );
}

export default function RadiologyOrderFromAppointmentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center p-10">
          <p className="text-sm font-medium text-slate-600">
            Loading Radiology...
          </p>
        </div>
      }
    >
      <RadiologyOrderFromAppointment />
    </Suspense>
  );
}
