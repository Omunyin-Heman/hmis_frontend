"use client";

import type { Patient } from "@/app/types/patient";

export default function PatientSummaryCard({
  patient,
}: {
  patient: Patient;
}) {
  return (
    <div className="rounded-xl bg-white p-6 shadow">

      <h2 className="text-xl font-bold">
        Patient Summary
      </h2>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">

        <div>
          <p className="text-sm text-gray-500">
            Patient Number
          </p>

          <p className="font-semibold">
            {patient?.patient_number ?? "N/A"}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Gender
          </p>

          <p className="font-semibold">
            {patient?.gender ?? "N/A"}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Date of Birth
          </p>

          <p className="font-semibold">
            {patient?.date_of_birth ?? "N/A"}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Phone
          </p>

          <p className="font-semibold">
            {patient?.phone ?? "N/A"}
          </p>
        </div>

      </div>

    </div>
  );
}