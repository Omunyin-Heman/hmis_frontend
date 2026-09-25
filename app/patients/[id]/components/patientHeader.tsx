"use client";

import type { Patient } from "@/app/types/patient";

export default function PatientHeader({
  patient,
}: {
  patient: Patient;
}) {
  return (
    <div className="bg-white rounded-xl shadow p-6 flex justify-between items-center">

      <div>

        <h1 className="text-3xl font-bold">
          {patient.first_name}{" "}
          {patient.middle_name}{" "}
          {patient.last_name}
        </h1>

        <p className="text-gray-500 mt-2">

          Patient No:
          <span className="font-semibold ml-2">
            {patient.patient_number}
          </span>

        </p>

      </div>

      <div>

        <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full">

          Active

        </span>

      </div>

    </div>
  );
}