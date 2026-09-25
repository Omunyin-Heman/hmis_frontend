"use client";

import { useState } from "react";

import SOAPEditor from "./SOAPEditor";
import DiagnosisWorkspace from "./DiagnosisWorkspace";
import TreatmentWorkspace from "./TreatmentWorkspace";
import LaboratoryWorkspace from "./LaboratoryWorkspace";
import PrescriptionWorkspace from "./PrescriptionWorkspace";
import RadiologyWorkspace from "./RadiologyWorkspace";
import ProceduresWorkspace from "./ProceduresWorkspace";
import AdmissionWorkspace from "./AdmissionWorkspace";
import ReferralWorkspace from "./ReferralWorkspace";
import AttachmentsWorkspace from "./AttachmentsWorkspace";

interface EncounterWorkspaceProps {
  patientId: number;
  encounterId: number;
}

export default function EncounterWorkspace({
  patientId,
  encounterId,
}: EncounterWorkspaceProps) {
  const [tab, setTab] = useState("soap");

  const tabs = [
    ["soap", "SOAP Note"],
    ["diagnosis", "Diagnosis"],
    ["treatment", "Treatment"],
    ["laboratory", "Laboratory"],
    ["radiology", "Radiology"],
    ["prescriptions", "Prescriptions"],
    ["procedures", "Procedures"],
    ["admission", "Admission"],
    ["referral", "Referral"],
    ["attachments", "Attachments"],
  ];

  return (
    <div className="rounded-xl bg-white shadow">
      {/* Header */}

      <div className="border-b px-6 py-5">
        <h2 className="text-xl font-bold">
          Live Encounter Workspace
        </h2>

        <p className="text-gray-500 text-sm mt-1">
          Complete clinical documentation and patient management.
        </p>
      </div>

      {/* Navigation */}

      <div className="flex overflow-x-auto border-b">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-6 py-4 whitespace-nowrap text-sm font-medium transition ${
              tab === key
                ? "border-b-2 border-blue-700 text-blue-700"
                : "text-gray-500 hover:text-black"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Workspace */}

      <div className="p-8 min-h-[600px]">
        {tab === "soap" && <SOAPEditor />}

        {tab === "diagnosis" && <DiagnosisWorkspace />}

        {tab === "treatment" && <TreatmentWorkspace />}

        {tab === "laboratory" && (
            <LaboratoryWorkspace
                patientId={patientId}
                encounterId={encounterId}
            />
            )}

        {tab === "radiology" && (
          <RadiologyWorkspace
            patientId={patientId}
            encounterId={encounterId}
          />
        )}

        {tab === "prescriptions" && (
          <PrescriptionWorkspace />
        )}

        {tab === "procedures" && <ProceduresWorkspace />}

        {tab === "admission" && (
          <AdmissionWorkspace
            patientId={patientId}
            encounterId={encounterId}
          />
        )}
        {tab === "referral" && <ReferralWorkspace />}

        {tab === "attachments" && <AttachmentsWorkspace />}
      </div>
    </div>
  );
}