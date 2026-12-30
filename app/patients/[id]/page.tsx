"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import { getPatient } from "@/app/lib/api";
import type { Patient } from "@/app/types/patient";

import PatientHeader from "./components/patientHeader";
import PatientInfo from "./components/PatientInfo";
import PatientQuickActions from "./components/PatientQuickActions";
import PatientSummaryDashboard from "./components/PatientSummaryDashboard";
import PatientTabs from "./components/PatientTabs";
import ClinicalTimeline from "./components/timeline/ClinicalTimeline";

interface PatientLoadResult {
  id: number;
  patient: Patient | null;
}

export default function PatientProfilePage() {
  const params = useParams();
  const id = Number(params.id);
  const hasValidId = Number.isInteger(id) && id > 0;

  const [patientResult, setPatientResult] =
    useState<PatientLoadResult | null>(null);

  useEffect(() => {
    if (!hasValidId) {
      return;
    }

    let mounted = true;

    async function loadPatient() {
      try {
        const data = await getPatient(id);

        if (mounted) {
          setPatientResult({
            id,
            patient: data,
          });
        }
      } catch {
        if (mounted) {
          setPatientResult({
            id,
            patient: null,
          });
        }
      }
    }

    void loadPatient();

    return () => {
      mounted = false;
    };
  }, [id, hasValidId]);

  const loading =
    hasValidId && patientResult?.id !== id;

  const patient =
    patientResult?.id === id
      ? patientResult.patient
      : null;

  if (loading) {
    return (
      <div className="rounded-xl bg-white shadow p-10 text-center">
        <h2 className="text-xl font-semibold">
          Loading patient...
        </h2>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="rounded-xl bg-white shadow p-10 text-center">
        <h2 className="text-2xl font-bold">
          Patient Not Found
        </h2>

        <p className="mt-2 text-gray-500">
          The requested patient could not be loaded.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <PatientHeader patient={patient} />

      <PatientInfo patient={patient} />

      <PatientQuickActions patient={patient} />

      <PatientSummaryDashboard patient={patient} />

      <PatientTabs patient={patient} />

      <ClinicalTimeline patientId={patient.id} />
    </div>
  );
}
