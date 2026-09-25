"use client";

import {
  ClipboardCheck,
  User,
  Stethoscope,
  Pill,
  FlaskConical,
  CalendarDays,
  Brain,
  Printer,
  FileText,
  CheckCircle,
} from "lucide-react";

interface EncounterSummaryProps {
  patientName?: string;
  encounterDate?: string;
  clinician?: string;
  chiefComplaint?: string;
  diagnosis?: string;
  examination?: string;
  orders?: string[];
  medications?: string[];
  followUp?: string;
  aiSummary?: string;
}

export default function EncounterSummary({
  patientName = "Patient Name",
  encounterDate = new Date().toLocaleString(),
  clinician = "Attending Clinician",
  chiefComplaint = "",
  diagnosis = "",
  examination = "",
  orders = [],
  medications = [],
  followUp = "",
  aiSummary = "",
}: EncounterSummaryProps) {

  return (

    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}

      <div className="border-b border-slate-200 p-6">

        <div className="flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-green-100 p-3">

              <ClipboardCheck
                className="text-green-700"
                size={24}
              />

            </div>

            <div>

              <h2 className="text-2xl font-bold">
                Encounter Summary
              </h2>

              <p className="text-sm text-slate-500">
                Final Clinical Documentation
              </p>

            </div>

          </div>

          <div className="flex gap-3">

            <button className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 hover:bg-slate-100">

              <Printer size={18} />

              Print

            </button>

            <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">

              <FileText size={18} />

              Export PDF

            </button>

          </div>

        </div>

      </div>

      {/* Patient Information */}

      <div className="grid gap-6 border-b border-slate-200 p-6 md:grid-cols-3">

        <InfoCard
          icon={<User size={18} />}
          title="Patient"
          value={patientName}
        />

        <InfoCard
          icon={<CalendarDays size={18} />}
          title="Encounter Date"
          value={encounterDate}
        />

        <InfoCard
          icon={<Stethoscope size={18} />}
          title="Clinician"
          value={clinician}
        />

      </div>

      {/* Clinical Summary */}

      <div className="space-y-8 p-6">

        <SummarySection
          title="Chief Complaint"
          value={chiefComplaint}
        />

        <SummarySection
          title="Clinical Examination"
          value={examination}
        />

        <SummarySection
          title="Final Diagnosis"
          value={diagnosis}
        />

        {/* Orders */}

        <div>

          <div className="mb-3 flex items-center gap-2">

            <FlaskConical
              className="text-purple-600"
              size={20}
            />

            <h3 className="font-semibold text-lg">
              Orders Requested
            </h3>

          </div>

          {orders.length === 0 ? (

            <p className="text-slate-500">
              No orders placed.
            </p>

          ) : (

            <ul className="list-disc space-y-2 pl-6">

              {orders.map((order, index) => (

                <li key={index}>{order}</li>

              ))}

            </ul>

          )}

        </div>

        {/* Medications */}

        <div>

          <div className="mb-3 flex items-center gap-2">

            <Pill
              className="text-emerald-600"
              size={20}
            />

            <h3 className="font-semibold text-lg">
              Prescribed Medication
            </h3>

          </div>

          {medications.length === 0 ? (

            <p className="text-slate-500">
              No medications prescribed.
            </p>

          ) : (

            <ul className="list-disc space-y-2 pl-6">

              {medications.map((drug, index) => (

                <li key={index}>{drug}</li>

              ))}

            </ul>

          )}

        </div>

        {/* Follow-up */}

        <SummarySection
          title="Follow-up Plan"
          value={followUp}
        />

        {/* AI Summary */}

        <div className="rounded-2xl border border-cyan-200 bg-cyan-50 p-5">

          <div className="mb-3 flex items-center gap-2">

            <Brain
              className="text-cyan-700"
              size={20}
            />

            <h3 className="font-semibold text-cyan-700">
              AI Clinical Summary
            </h3>

          </div>

          <p className="text-slate-700">

            {aiSummary || "AI-generated encounter summary will appear here after AI integration."}

          </p>

        </div>

      </div>

      {/* Footer */}

      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 p-6">

        <div className="flex items-center gap-2 text-green-700">

          <CheckCircle size={18} />

          <span className="font-medium">

            Encounter Documentation Complete

          </span>

        </div>

        <button className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700">

          Sign & Close Encounter

        </button>

      </div>

    </div>
  );
}

/* ---------------------------------------------------------------- */

interface InfoCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
}

function InfoCard({
  icon,
  title,
  value,
}: InfoCardProps) {

  return (

    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">

      <div className="mb-2 flex items-center gap-2 text-blue-600">

        {icon}

        <span className="text-sm font-semibold">

          {title}

        </span>

      </div>

      <p className="font-semibold text-slate-800">

        {value}

      </p>

    </div>

  );

}

/* ---------------------------------------------------------------- */

interface SectionProps {
  title: string;
  value: string;
}

function SummarySection({
  title,
  value,
}: SectionProps) {

  return (

    <div>

      <h3 className="mb-2 text-lg font-semibold">

        {title}

      </h3>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">

        <p className="whitespace-pre-wrap text-slate-700">

          {value || "Not documented."}

        </p>

      </div>

    </div>

  );

}