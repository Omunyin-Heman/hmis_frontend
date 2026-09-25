"use client";

import type { Patient } from "@/app/types/patient";

export default function PatientInfo({
  patient,
}: {
  patient: Patient;
}) {
  return (
    <div className="bg-white rounded-xl shadow p-6">

      <h2 className="text-xl font-bold mb-4">

        Demographics

      </h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">

        <div>

          <p className="text-gray-500">
            Gender
          </p>

          <p>{patient.gender}</p>

        </div>

        <div>

          <p className="text-gray-500">
            Date of Birth
          </p>

          <p>{patient.date_of_birth}</p>

        </div>

        <div>

          <p className="text-gray-500">
            Phone
          </p>

          <p>{patient.phone}</p>

        </div>

        <div>

          <p className="text-gray-500">
            National ID
          </p>

          <p>{patient.national_id}</p>

        </div>

        <div>

          <p className="text-gray-500">
            Address
          </p>

          <p>{patient.address}</p>

        </div>

      </div>

    </div>
  );
}