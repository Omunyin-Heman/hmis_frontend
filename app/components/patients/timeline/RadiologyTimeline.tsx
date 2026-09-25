"use client";

import { useEffect, useState } from "react";

import {
  Scan,
  Loader2,
  CheckCircle,
  Clock,
  FileText,
} from "lucide-react";

import { fetchWithAuth } from "@/app/lib/api";
import TimelineEvent from "./TimelineEvent";

interface Props {
  patientId: number;
}

interface RadiologyStudy {
  id: number;
  study_number: string;
  modality: string;
  examination: string;
  body_part: string;
  status: string;
  report?: string;
  impression?: string;
  radiologist?: string;
  requested_by?: string;
  performed_at?: string;
  created_at: string;
}

export default function RadiologyTimeline({
  patientId,
}: Props) {

  const [studies, setStudies] = useState<RadiologyStudy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudies();
  }, [patientId]);

  async function loadStudies() {
    try {
      setLoading(true);

      const data = await fetchWithAuth(
        `/patients/${patientId}/radiology/`
      );

      setStudies(data);

    } catch (error) {
      console.error(error);
      setStudies([]);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-center gap-3">
          <Loader2
            className="animate-spin text-cyan-600"
            size={22}
          />
          <span>Loading radiology history...</span>
        </div>
      </div>
    );
  }

  if (studies.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <h2 className="text-xl font-semibold">
          Radiology History
        </h2>

        <p className="mt-3 text-slate-500">
          No imaging studies found.
        </p>

      </div>
    );
  }

  return (
    <div className="space-y-5">

      <div>

        <h2 className="text-2xl font-bold text-slate-800">
          Radiology History
        </h2>

        <p className="text-slate-500">
          X-Ray • CT • MRI • Ultrasound • ECG • Imaging Reports
        </p>

      </div>

      {studies.map((study) => (

        <TimelineEvent
          key={study.id}
          title={`${study.modality} • ${study.examination}`}
          subtitle={`Study #${study.study_number}`}
          description={study.impression || "Awaiting report"}
          date={new Date(
            study.created_at
          ).toLocaleDateString()}
          time={new Date(
            study.created_at
          ).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
          icon={<Scan size={18} />}
          color="bg-cyan-600"
        >

          <div className="grid gap-5 md:grid-cols-4">

            <div>

              <p className="text-xs uppercase text-slate-500">
                Body Part
              </p>

              <p className="font-medium">
                {study.body_part}
              </p>

            </div>

            <div>

              <p className="text-xs uppercase text-slate-500">
                Requested By
              </p>

              <p className="font-medium">
                {study.requested_by || "-"}
              </p>

            </div>

            <div>

              <p className="text-xs uppercase text-slate-500">
                Radiologist
              </p>

              <p className="font-medium">
                {study.radiologist || "Pending"}
              </p>

            </div>

            <div>

              <p className="text-xs uppercase text-slate-500">
                Status
              </p>

              <div className="flex items-center gap-2">

                {study.status === "COMPLETED" ? (
                  <CheckCircle
                    size={16}
                    className="text-green-600"
                  />
                ) : (
                  <Clock
                    size={16}
                    className="text-orange-500"
                  />
                )}

                <span className="font-medium">
                  {study.status}
                </span>

              </div>

            </div>

          </div>

          {study.report && (

            <div className="mt-5 rounded-xl border border-cyan-100 bg-cyan-50 p-4">

              <div className="mb-2 flex items-center gap-2">

                <FileText
                  size={18}
                  className="text-cyan-700"
                />

                <h4 className="font-semibold text-cyan-700">
                  Radiology Report
                </h4>

              </div>

              <p className="text-slate-700 whitespace-pre-line">
                {study.report}
              </p>

            </div>

          )}

          {study.impression && (

            <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

              <h4 className="font-semibold text-emerald-700">
                Impression
              </h4>

              <p className="mt-2 text-slate-700">
                {study.impression}
              </p>

            </div>

          )}

          {study.performed_at && (

            <div className="mt-4 text-sm text-slate-500">

              Performed on{" "}
              <strong>
                {new Date(
                  study.performed_at
                ).toLocaleString()}
              </strong>

            </div>

          )}

        </TimelineEvent>

      ))}

    </div>
  );
}