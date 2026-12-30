"use client";

import { useState } from "react";
import type { Patient } from "@/app/types/patient";

import OverviewTab from "./OverviewTab";
import VitalsTab from "./VitalsTab";
import ClinicalNotesTab from "./ClinicalNotesTab";
import DiagnosisTab from "./DiagnosisTab";
import TreatmentTab from "./TreatmentTab";
import LaboratoryTab from "./LaboratoryTab";
import RadiologyTab from "./RadiologyTab";
import AdmissionTab from "./AdmissionTab";
import ReferralTab from "./ReferralTab";
import ProceduresTab from "./ProceduresTab";
import AttachmentsTab from "./AttachmentsTab";

interface PatientTabsProps {
  patient: Patient;
}

export default function PatientTabs({ patient }: PatientTabsProps) {
  const [active, setActive] = useState("overview");

  const tabs = [
    { key: "overview", label: "Overview" },
    { key: "vitals", label: "Vitals" },
    { key: "notes", label: "Clinical Notes" },
    { key: "diagnosis", label: "Diagnosis" },
    { key: "treatment", label: "Treatment" },
    { key: "laboratory", label: "Laboratory" },
    { key: "radiology", label: "Radiology" },
    { key: "admission", label: "Admissions" },
    { key: "referral", label: "Referrals" },
    { key: "procedures", label: "Procedures" },
    { key: "attachments", label: "Attachments" },
  ] as const;

  return (
    <div className="rounded-xl bg-white shadow">
      <div className="flex overflow-x-auto border-b">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActive(key)}
            className={`px-5 py-4 whitespace-nowrap text-sm font-medium ${
              active === key
                ? "border-b-2 border-blue-700 text-blue-700"
                : "text-gray-500 hover:text-black"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="p-6">
        {active === "overview" && <OverviewTab patient={patient} />}

        {active === "vitals" && <VitalsTab patientId={patient.id} />}

        {active === "notes" && <ClinicalNotesTab />}

        {active === "diagnosis" && <DiagnosisTab />}

        {active === "treatment" && <TreatmentTab />}

        {active === "laboratory" && <LaboratoryTab />}

        {active === "radiology" && <RadiologyTab />}

        {active === "admission" && <AdmissionTab />}

        {active === "referral" && <ReferralTab />}

        {active === "procedures" && <ProceduresTab />}

        {active === "attachments" && <AttachmentsTab />}
      </div>
    </div>
  );
}