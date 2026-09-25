"use client";

import VitalsPanel from "./VitalsPanel";
import ChiefComplaintPanel from "./ChiefComplaintPanel";
import HistoryPanel from "./HistoryPanel";
import PhysicalExaminationPanel from "./PhysicalExaminationPanel";
import DiagnosisPanel from "./DiagnosisPanel";
import OrdersPanel from "./OrdersPanel";
import PrescriptionPanel from "./PrescriptionPanel";
import ClinicalNotesPanel from "./ClinicalNotesPanel";
import EncounterSummary from "./EncounterSummary";

interface Props {
  patientId: number;
}

export default function ClinicalWorkspace({
  patientId,
}: Props) {

  return (

    <div className="space-y-8">

      {/* ====================================================== */}

      {/* PAGE HEADER */}

      {/* ====================================================== */}

      <div className="rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500 p-8 text-white shadow-xl">

        <h1 className="text-4xl font-bold">

          Enterprise Clinical Workspace

        </h1>

        <p className="mt-2 text-blue-100">

          Complete consultation, diagnosis, investigations,
          treatment, documentation and encounter closure.

        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-4">

          <StatusCard
            title="Patient"
            value={`#${patientId}`}
          />

          <StatusCard
            title="Encounter"
            value="Active"
          />

          <StatusCard
            title="Clinician"
            value="Signed In"
          />

          <StatusCard
            title="AI Copilot"
            value="Available"
          />

        </div>

      </div>

      {/* ====================================================== */}

      {/* ROW 1 */}

      {/* ====================================================== */}

      <div className="grid gap-6 xl:grid-cols-2">

        <VitalsPanel />

        <ChiefComplaintPanel />

      </div>

      {/* ====================================================== */}

      {/* ROW 2 */}

      {/* ====================================================== */}

      <HistoryPanel />

      {/* ====================================================== */}

      {/* ROW 3 */}

      {/* ====================================================== */}

      <PhysicalExaminationPanel />

      {/* ====================================================== */}

      {/* ROW 4 */}

      {/* ====================================================== */}

      <DiagnosisPanel />

      {/* ====================================================== */}

      {/* ROW 5 */}

      {/* ====================================================== */}

      <OrdersPanel />

      {/* ====================================================== */}

      {/* ROW 6 */}

      {/* ====================================================== */}

      <PrescriptionPanel />

      {/* ====================================================== */}

      {/* ROW 7 */}

      {/* ====================================================== */}

      <ClinicalNotesPanel />

      {/* ====================================================== */}

      {/* FINAL */}

      {/* ====================================================== */}

      <EncounterSummary
        patientName="Patient"
        clinician="Attending Clinician"
      />

    </div>

  );

}

/* ========================================================== */

interface StatusCardProps {
  title: string;
  value: string;
}

function StatusCard({
  title,
  value,
}: StatusCardProps) {

  return (

    <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">

      <p className="text-sm text-blue-100">

        {title}

      </p>

      <h3 className="mt-2 text-xl font-bold">

        {value}

      </h3>

    </div>

  );

}