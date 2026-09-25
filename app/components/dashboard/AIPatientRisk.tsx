"use client";

import { AlertTriangle } from "lucide-react";

export default function AIPatientRisk() {
  const patients = [
    { name: "John Kamau", score: 92 },
    { name: "Mary Atieno", score: 84 },
    { name: "Peter Otieno", score: 81 },
    { name: "Jane Wanjiku", score: 77 },
  ];

  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <div className="flex items-center gap-3 mb-6">

        <AlertTriangle className="text-red-600" size={28} />

        <h2 className="text-xl font-bold">
          High Risk Patients
        </h2>

      </div>

      <div className="space-y-4">

        {patients.map((patient) => (

          <div
            key={patient.name}
            className="flex justify-between border rounded-xl p-4"
          >

            <span>{patient.name}</span>

            <span className="font-bold text-red-600">

              {patient.score}%

            </span>

          </div>

        ))}

      </div>

    </div>
  );
}