"use client";

import { useEffect, useState } from "react";
import { Bed, Loader2 } from "lucide-react";

import { fetchWithAuth } from "@/app/lib/api";
import TimelineEvent from "./TimelineEvent";

interface Props {
  patientId: number;
}

interface Admission {
  id: number;
  admission_number: string;
  ward: string;
  bed: string;
  admission_date: string;
  discharge_date?: string | null;
  status: string;
  attending_physician?: string;
  diagnosis?: string;
}

export default function AdmissionTimeline({
  patientId,
}: Props) {
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAdmissions();
  }, [patientId]);

  async function loadAdmissions() {
    try {
      setLoading(true);

      const data = await fetchWithAuth(
        `/patients/${patientId}/admissions/`
      );

      setAdmissions(data);
    } catch (error) {
      console.error(error);
      setAdmissions([]);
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
          <span>Loading admissions...</span>
        </div>
      </div>
    );
  }

  if (admissions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="text-xl font-semibold">
          Admission History
        </h2>

        <p className="mt-3 text-slate-500">
          No admissions found.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">

      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Admission History
        </h2>

        <p className="text-slate-500">
          Ward admissions, transfers and discharge history
        </p>
      </div>

      {admissions.map((admission) => (
        <TimelineEvent
          key={admission.id}
          title={`Admission ${admission.admission_number}`}
          subtitle={`${admission.ward} • Bed ${admission.bed}`}
          description={
            admission.diagnosis || "No diagnosis recorded."
          }
          date={new Date(
            admission.admission_date
          ).toLocaleDateString()}
          time={new Date(
            admission.admission_date
          ).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
          icon={<Bed size={18} />}
          color="bg-green-600"
        >
          <div className="grid gap-5 md:grid-cols-4">

            <div>
              <p className="text-xs uppercase text-slate-500">
                Ward
              </p>

              <p className="font-medium">
                {admission.ward}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase text-slate-500">
                Bed
              </p>

              <p className="font-medium">
                {admission.bed}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase text-slate-500">
                Status
              </p>

              <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                {admission.status}
              </span>
            </div>

            <div>
              <p className="text-xs uppercase text-slate-500">
                Attending Physician
              </p>

              <p className="font-medium">
                {admission.attending_physician || "Not Assigned"}
              </p>
            </div>

          </div>

          {admission.discharge_date && (
            <div className="mt-5 rounded-xl bg-slate-50 p-4 border border-slate-200">

              <p className="text-sm text-slate-600">
                <strong>Discharged:</strong>{" "}
                {new Date(
                  admission.discharge_date
                ).toLocaleDateString()}
              </p>

            </div>
          )}

        </TimelineEvent>
      ))}

    </div>
  );
}