"use client";

import { useEffect, useState } from "react";
import {
  ClipboardCheck,
  Loader2,
} from "lucide-react";

import { fetchWithAuth } from "@/app/lib/api";
import TimelineEvent from "./TimelineEvent";

interface Props {
  patientId: number;
}

interface Procedure {
  id: number;
  name: string;
  description?: string;
  performed_by?: string;
  performed_at: string;
  status: string;
}

export default function ProcedureTimeline({
  patientId,
}: Props) {
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProcedures();
  }, [patientId]);

  async function loadProcedures() {
    try {
      setLoading(true);

      const timeline = await fetchWithAuth(
        `/patients/${patientId}/timeline/`
      );

      const procedureEvents = Array.isArray(timeline)
        ? timeline.filter(
            (event: any) => event.type === "Procedure"
          )
        : [];

      const mappedProcedures: Procedure[] =
        procedureEvents.map((event: any, index: number) => ({
          id: event.data?.procedure_id ?? index,
          name: event.title ?? "Procedure",
          description: event.description ?? "",
          performed_by:
            event.data?.performed_by ?? undefined,
          performed_at: event.time,
          status: event.data?.status ?? "COMPLETED",
        }));

      setProcedures(mappedProcedures);
    } catch (error) {
      console.error(
        "Failed to load procedure timeline:",
        error
      );
      setProcedures([]);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-center gap-3">
          <Loader2
            className="animate-spin text-indigo-600"
            size={22}
          />
          <span>Loading procedures...</span>
        </div>
      </div>
    );
  }

  if (procedures.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="text-xl font-semibold">
          Procedure History
        </h2>

        <p className="mt-3 text-slate-500">
          No procedures found.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Procedure History
        </h2>

        <p className="text-slate-500">
          Procedures performed during patient care
        </p>
      </div>

      {procedures.map((procedure) => (
        <TimelineEvent
          key={procedure.id}
          title={procedure.name}
          subtitle={`Status: ${procedure.status}`}
          description={
            procedure.description ||
            "No procedure description recorded."
          }
          date={new Date(
            procedure.performed_at
          ).toLocaleDateString()}
          time={new Date(
            procedure.performed_at
          ).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
          icon={<ClipboardCheck size={18} />}
          color="bg-indigo-600"
        >
          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <p className="text-xs uppercase text-slate-500">
                Procedure
              </p>

              <p className="font-medium">
                {procedure.name}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase text-slate-500">
                Performed By
              </p>

              <p className="font-medium">
                {procedure.performed_by || "Not recorded"}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase text-slate-500">
                Status
              </p>

              <span className="inline-flex rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
                {procedure.status}
              </span>
            </div>
          </div>
        </TimelineEvent>
      ))}
    </div>
  );
}