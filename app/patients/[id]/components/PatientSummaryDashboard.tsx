"use client";

import PatientSummaryCard from "./PatientSummaryCard";
import AIRecommendationsCard from "./AIRecommendationsCard";
import ActiveMedicationCard from "./ActiveMedicationCard";
import RiskScoreCard from "./RiskScoreCard";
import ClinicalAlertsCard from "./ClinicalAlertsCard";
import VitalTrendCard from "./VitalTrendCard";
import AllergyCard from "./AllergyCard";
import AlertCard from "./AlertCard";
import PendingLabOrdersCard from "./PendingLabOrdersCard";
import RadiologySummaryCard from "./RadiologySummaryCard";
import FollowUpReminderCard from "./FollowUpReminderCard";
import type { Patient } from "@/app/types/patient";

interface Props {
  patient: Patient;
}

export default function PatientSummaryDashboard({
  patient,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

      {/* =====================================================
          MAIN COLUMN
      ===================================================== */}

      <div className="space-y-6 lg:col-span-2">

        <PatientSummaryCard
          patient={patient}
        />

        <AIRecommendationsCard />

        <ActiveMedicationCard patientId={patient.id} />

        <PendingLabOrdersCard />

        <RadiologySummaryCard />

        <FollowUpReminderCard />

      </div>


      {/* =====================================================
          RIGHT COLUMN
      ===================================================== */}

      <div className="space-y-6">

        <RiskScoreCard />

        <ClinicalAlertsCard
          alerts={patient?.clinical_alerts ?? []}
        />

        <VitalTrendCard patientId={patient.id} />

        <AllergyCard
          allergies={patient?.allergies ?? []}
        />

        <AlertCard
          alerts={patient?.alerts ?? []}
        />

      </div>

    </div>
  );
}