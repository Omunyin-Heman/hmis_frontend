"use client";

import type { PatientVitalSummary } from "@/app/types/patient";

interface Props {
  vitals?: PatientVitalSummary;
}

export default function VitalsCard({ vitals }: Props) {
  return (
    <div className="bg-white rounded-xl shadow p-5">

      <h3 className="font-bold mb-4">
        Latest Vitals
      </h3>

      <div className="grid grid-cols-2 gap-4">

        <div>
          <p className="text-gray-500 text-sm">BP</p>
          <p>
            {vitals
              ? `${vitals.systolic_bp ?? "--"}/${vitals.diastolic_bp ?? "--"}`
              : "--"}
          </p>
        </div>

        <div>
          <p className="text-gray-500 text-sm">Pulse</p>
          <p>{vitals?.pulse ?? "--"}</p>
        </div>

        <div>
          <p className="text-gray-500 text-sm">Temperature</p>
          <p>{vitals?.temperature || "--"} °C</p>
        </div>

        <div>
          <p className="text-gray-500 text-sm">SpO₂</p>
          <p>{vitals?.oxygen_saturation ?? "--"}%</p>
        </div>

        <div>
          <p className="text-gray-500 text-sm">BMI</p>
          <p>{vitals?.bmi ?? "--"}</p>
        </div>

      </div>

    </div>
  );
}