"use client";

import { useEffect, useState } from "react";

import {
  Stethoscope,
  Loader2,
} from "lucide-react";

import { fetchWithAuth } from "@/app/lib/api";

import TimelineEvent from "./TimelineEvent";

interface Props {
  patientId: number;
}

interface Encounter {
  id: number;
  visit_number: string;
  visit_type: string;
  status: string;
  provider?: string;
  diagnosis?: string;
  created_at: string;
}

export default function EncounterTimeline({
  patientId,
}: Props) {
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEncounters();
  }, [patientId]);

  async function loadEncounters() {
    try {
      setLoading(true);

      const data = await fetchWithAuth(
        `/patients/${patientId}/encounters/`
      );

      setEncounters(data);
    } catch (error) {
      console.error(error);
      setEncounters([]);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <div className="flex items-center justify-center gap-3">

          <Loader2
            className="animate-spin text-blue-600"
            size={22}
          />

          <span>Loading encounters...</span>

        </div>

      </div>
    );
  }

  if (encounters.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <h2 className="text-xl font-semibold">

          Clinical Encounters

        </h2>

        <p className="mt-3 text-slate-500">

          No clinical encounters found.

        </p>

      </div>
    );
  }

  return (
    <div className="space-y-5">

      <div>

        <h2 className="text-2xl font-bold text-slate-800">

          Clinical Encounters

        </h2>

        <p className="text-slate-500">

          OPD • IPD • Emergency • Follow-up Visits

        </p>

      </div>

      {encounters.map((encounter) => (

        <TimelineEvent
          key={encounter.id}
          title={`${encounter.visit_type} Encounter`}
          subtitle={`Visit No: ${encounter.visit_number}`}
          description={
            encounter.diagnosis || "No diagnosis recorded."
          }
          date={new Date(
            encounter.created_at
          ).toLocaleDateString()}
          time={new Date(
            encounter.created_at
          ).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
          color="bg-blue-600"
          icon={<Stethoscope size={18} />}
        >

          <div className="grid gap-4 md:grid-cols-3">

            <div>

              <p className="text-xs uppercase text-slate-500">

                Provider

              </p>

              <p className="font-medium">

                {encounter.provider || "Unassigned"}

              </p>

            </div>

            <div>

              <p className="text-xs uppercase text-slate-500">

                Status

              </p>

              <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">

                {encounter.status}

              </span>

            </div>

            <div>

              <p className="text-xs uppercase text-slate-500">

                Diagnosis

              </p>

              <p className="font-medium">

                {encounter.diagnosis || "-"}

              </p>

            </div>

          </div>

        </TimelineEvent>

      ))}

    </div>
  );
}