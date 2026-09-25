"use client";

import { useEffect, useState } from "react";

import {
  Pill,
  Loader2,
  CheckCircle,
  Clock,
  Shield,
} from "lucide-react";

import { fetchWithAuth } from "@/app/lib/api";
import TimelineEvent from "./TimelineEvent";

interface Props {
  patientId: number;
}

interface Medication {
  id: number;
  prescription_number: string;
  medication_name: string;
  dosage: string;
  frequency: string;
  route: string;
  duration: string;
  status: string;
  prescribed_by?: string;
  dispensed_by?: string;
  administered_by?: string;
  created_at: string;
}

export default function MedicationTimeline({
  patientId,
}: Props) {

  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMedications();
  }, [patientId]);

  async function loadMedications() {
    try {
      setLoading(true);

      const data = await fetchWithAuth(
        `/patients/${patientId}/medications/`
      );

      setMedications(data);

    } catch (error) {
      console.error(error);
      setMedications([]);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-center gap-3">
          <Loader2
            className="animate-spin text-green-600"
            size={22}
          />
          <span>Loading medication history...</span>
        </div>
      </div>
    );
  }

  if (medications.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <h2 className="text-xl font-semibold">
          Medication History
        </h2>

        <p className="mt-3 text-slate-500">
          No medication history found.
        </p>

      </div>
    );
  }

  return (
    <div className="space-y-5">

      <div>

        <h2 className="text-2xl font-bold text-slate-800">
          Medication History
        </h2>

        <p className="text-slate-500">
          Prescriptions • Dispensing • Administration
        </p>

      </div>

      {medications.map((medication) => (

        <TimelineEvent
          key={medication.id}
          title={medication.medication_name}
          subtitle={`Prescription #${medication.prescription_number}`}
          description={`${medication.dosage} • ${medication.frequency}`}
          date={new Date(
            medication.created_at
          ).toLocaleDateString()}
          time={new Date(
            medication.created_at
          ).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
          icon={<Pill size={18} />}
          color="bg-green-600"
        >

          <div className="grid gap-5 md:grid-cols-4">

            <div>
              <p className="text-xs uppercase text-slate-500">
                Route
              </p>

              <p className="font-medium">
                {medication.route}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase text-slate-500">
                Duration
              </p>

              <p className="font-medium">
                {medication.duration}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase text-slate-500">
                Prescribed By
              </p>

              <p className="font-medium">
                {medication.prescribed_by || "-"}
              </p>
            </div>

            <div>

              <p className="text-xs uppercase text-slate-500">
                Status
              </p>

              <div className="flex items-center gap-2">

                {medication.status === "COMPLETED" ? (

                  <CheckCircle
                    className="text-green-600"
                    size={16}
                  />

                ) : (

                  <Clock
                    className="text-orange-500"
                    size={16}
                  />

                )}

                <span className="font-medium">
                  {medication.status}
                </span>

              </div>

            </div>

          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

              <div className="mb-2 flex items-center gap-2">

                <Shield
                  className="text-blue-600"
                  size={18}
                />

                <h4 className="font-semibold">
                  Dispensing
                </h4>

              </div>

              <p className="text-sm text-slate-700">
                Dispensed By:
              </p>

              <p className="font-medium">
                {medication.dispensed_by || "Pending"}
              </p>

            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

              <div className="mb-2 flex items-center gap-2">

                <Shield
                  className="text-emerald-600"
                  size={18}
                />

                <h4 className="font-semibold">
                  Administration
                </h4>

              </div>

              <p className="text-sm text-slate-700">
                Administered By:
              </p>

              <p className="font-medium">
                {medication.administered_by || "Awaiting Administration"}
              </p>

            </div>

          </div>

        </TimelineEvent>

      ))}

    </div>
  );
}