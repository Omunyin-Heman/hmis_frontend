"use client";

import {
  Calendar,
  UserRound,
  Stethoscope,
  Clock3,
  CheckCircle2,
} from "lucide-react";

interface EncounterHeaderProps {
  encounter: any;
}

export default function EncounterHeader({
  encounter,
}: EncounterHeaderProps) {
  const patient = encounter?.patient ?? {};

  return (
    <div className="rounded-xl bg-white shadow">

      <div className="p-6">

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">

          {/* Patient Information */}

          <div>

            <h1 className="text-3xl font-bold text-gray-900">

              {patient.full_name || "Unknown Patient"}

            </h1>

            <div className="mt-2 flex flex-wrap gap-6 text-sm text-gray-600">

              <div className="flex items-center gap-2">

                <UserRound size={16} />

                <span>

                  {patient.patient_number || "N/A"}

                </span>

              </div>

              <div>

                {patient.age || "--"} Years

              </div>

              <div>

                {patient.gender || "--"}

              </div>

            </div>

          </div>

          {/* Encounter Details */}

          <div className="grid grid-cols-2 gap-4 text-sm">

            <InfoItem
              icon={<Calendar size={16} />}
              label="Encounter Date"
              value={
                encounter?.date || "Today"
              }
            />

            <InfoItem
              icon={<Stethoscope size={16} />}
              label="Clinic"
              value={
                encounter?.clinic ||
                "General OPD"
              }
            />

            <InfoItem
              icon={<UserRound size={16} />}
              label="Clinician"
              value={
                encounter?.clinician ||
                "Not Assigned"
              }
            />

            <InfoItem
              icon={<Clock3 size={16} />}
              label="Status"
              value={
                encounter?.status ||
                "In Progress"
              }
            />

          </div>

        </div>

      </div>

      {/* Workflow */}

      <div className="border-t px-6 py-4">

        <div className="flex flex-wrap gap-3">

          <WorkflowStep
            title="Triage"
            completed
          />

          <WorkflowStep
            title="Consultation"
            active
          />

          <WorkflowStep
            title="Laboratory"
          />

          <WorkflowStep
            title="Radiology"
          />

          <WorkflowStep
            title="Prescription"
          />

          <WorkflowStep
            title="Billing"
          />

          <WorkflowStep
            title="Discharge"
          />

        </div>

      </div>

    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">

      <div className="text-blue-700 mt-1">

        {icon}

      </div>

      <div>

        <div className="text-gray-500 text-xs">

          {label}

        </div>

        <div className="font-medium">

          {value}

        </div>

      </div>

    </div>
  );
}

function WorkflowStep({
  title,
  completed = false,
  active = false,
}: {
  title: string;
  completed?: boolean;
  active?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
        completed
          ? "bg-green-100 text-green-700"
          : active
          ? "bg-blue-100 text-blue-700"
          : "bg-gray-100 text-gray-600"
      }`}
    >
      {completed && <CheckCircle2 size={16} />}

      {title}
    </div>
  );
}