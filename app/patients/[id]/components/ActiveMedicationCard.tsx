"use client";

import {
  Pill,
  Clock3,
  UserRound,
  AlertTriangle,
} from "lucide-react";

import { useEffect, useState } from "react";

import { getPatientTreatments } from "@/app/lib/api";

interface Medication {
  id: number;
  drug: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  prescribed_by?: number | null;
  prescribed_at?: string;
}

interface Props {
  patientId: number;
  medications?: Medication[];
}

export default function ActiveMedicationCard({
  patientId,
  medications,
}: Props) {
  console.log("ACTIVE MEDICATION CARD patientId:", patientId);

  const [meds, setMeds] = useState<Medication[]>(medications ?? []);
  const [loading, setLoading] = useState(!medications);

  useEffect(() => {
    if (medications) {
      setMeds(medications);
      setLoading(false);
      return;
    }

    async function loadTreatments() {
      try {
        setLoading(true);

        console.log(
          "LOADING TREATMENTS FOR PATIENT:",
          patientId
        );

        const data = await getPatientTreatments(patientId);
        setMeds(data ?? []);
      } catch (error) {
        console.error(
          "Failed to load patient treatments:",
          error
        );

        setMeds([]);
      } finally {
        setLoading(false);
      }
    }

    loadTreatments();
  }, [patientId, medications]);

  function riskColor(level: string) {
    switch (level) {
      case "HIGH":
        return "bg-red-100 text-red-700";

      case "MEDIUM":
        return "bg-yellow-100 text-yellow-700";

      default:
        return "bg-green-100 text-green-700";
    }
  }

  return (
    <div className="rounded-xl bg-white shadow">

      <div className="border-b px-6 py-5 flex justify-between">

        <div>

          <h2 className="text-lg font-bold">

            Active Medications

          </h2>

          <p className="text-sm text-gray-500">

            Current prescribed medicines

          </p>

        </div>

        <Pill
          className="text-blue-700"
          size={24}
        />

      </div>

      <div className="divide-y">

        {meds.map((med) => (

          <div
            key={med.id}
            className="p-5 hover:bg-gray-50 transition"
          >

            <div className="flex justify-between">

              <div>

                <h3 className="font-semibold">

                  {med.drug}

                </h3>

                <p className="text-sm text-gray-500">

                  {med.dosage}

                </p>

              </div>

            </div>

            <div className="grid grid-cols-2 gap-3 mt-4 text-sm">

              <div className="flex gap-2 items-center">

                <Clock3 size={16} />

                {med.frequency}

              </div>

              <div>

                Duration

                <div className="font-medium">

                  {med.duration}

                </div>

              </div>

              <div className="flex gap-2 items-center">

                <UserRound size={16} />

              </div>

              <div className="flex gap-2 items-center">

                <AlertTriangle size={16} />

                Monitor

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}