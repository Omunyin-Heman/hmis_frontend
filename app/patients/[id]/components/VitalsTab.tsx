"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Activity, CalendarClock } from "lucide-react";
import { getPatientVitalsChart } from "@/app/lib/api";

type VitalValue = number | string | null;

interface VitalRecord {
  id: number;
  date: string;
  temperature: VitalValue;
  pulse: VitalValue;
  respiratory_rate: VitalValue;
  systolic: VitalValue;
  diastolic: VitalValue;
  spo2: VitalValue;
  weight: VitalValue;
  height: VitalValue;
  bmi: VitalValue;
  blood_sugar: VitalValue;
  pain_score: VitalValue;
  chief_complaint: string | null;
  allergies: string | null;
  nurse_notes: string | null;
}

interface Props {
  patientId: number;
}

function displayValue(value: VitalValue, unit = "") {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  return `${value}${unit}`;
}

function displayDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString();
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  if (!value?.trim()) return null;

  return (
    <div className="rounded-lg bg-gray-50 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">
        {value}
      </p>
    </div>
  );
}

export default function VitalsTab({ patientId }: Props) {
  const [vitals, setVitals] = useState<VitalRecord[]>([]);
  const [loading, setLoading] = useState(Boolean(patientId));
  const [error, setError] = useState<string | null>(null);

  const loadVitals = useCallback(async (active: () => boolean = () => true) => {
    try {
      const data = await getPatientVitalsChart(patientId);

      if (!Array.isArray(data)) {
        throw new Error("The server returned an unexpected vitals response.");
      }

      const sorted = [...data].sort((a, b) => {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });

      if (!active()) return;

      setError(null);
      setVitals(sorted);
    } catch (err) {
      console.error("Failed to load patient vital history:", err);

      if (!active()) return;

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load vital observations."
      );
    } finally {
      if (active()) {
        setLoading(false);
      }
    }
  }, [patientId]);

  useEffect(() => {
    if (!patientId) return;

    let mounted = true;

    void Promise.resolve().then(() => loadVitals(() => mounted));

    return () => {
      mounted = false;
    };
  }, [patientId, loadVitals]);

  const displayError = patientId
    ? error
    : "Patient ID is unavailable.";

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Patient Vitals History
          </h2>
          <p className="text-sm text-gray-500">
            Recorded observations, newest first.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void loadVitals();
          }}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {loading && (
        <div className="rounded-lg border bg-gray-50 px-5 py-10 text-center text-sm text-gray-500">
          Loading patient vital observations...
        </div>
      )}

      {!loading && displayError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-5">
          <p className="text-sm text-red-700">{displayError}</p>
          <button
            type="button"
            onClick={() => {
            setLoading(true);
            void loadVitals();
          }}
            className="mt-3 text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && vitals.length === 0 && (
        <div className="rounded-lg border bg-gray-50 px-5 py-12 text-center">
          <Activity className="mx-auto mb-3 text-gray-400" size={30} />
          <p className="font-medium text-gray-700">
            No vital observations recorded
          </p>
          <p className="mt-1 text-sm text-gray-500">
            This patient has no available vital history.
          </p>
        </div>
      )}

      {!loading && !error && vitals.length > 0 && (
        <>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <CalendarClock size={17} />
            {vitals.length} {vitals.length === 1 ? "record" : "records"}
          </div>

          <div className="space-y-4">
            {vitals.map((record) => (
              <article
                key={record.id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-gray-50 px-4 py-3">
                  <h3 className="font-semibold text-gray-800">
                    Vital observation
                  </h3>
                  <time
                    dateTime={record.date}
                    className="text-sm text-gray-600"
                  >
                    {displayDate(record.date)}
                  </time>
                </div>

                <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4">
                  <Measurement label="Blood pressure" value={
                    record.systolic != null && record.diastolic != null
                      ? `${record.systolic}/${record.diastolic}`
                      : "—"
                  } unit="mmHg" />

                  <Measurement label="Pulse" value={displayValue(record.pulse)} unit="bpm" />
                  <Measurement label="Temperature" value={displayValue(record.temperature)} unit="°C" />
                  <Measurement label="Respiratory rate" value={displayValue(record.respiratory_rate)} unit="/min" />
                  <Measurement label="SpO2" value={displayValue(record.spo2)} unit="%" />
                  <Measurement label="Weight" value={displayValue(record.weight)} unit="kg" />
                  <Measurement label="Height" value={displayValue(record.height)} unit="cm" />
                  <Measurement label="BMI" value={displayValue(record.bmi)} unit="kg/m²" />
                  <Measurement label="Blood sugar" value={displayValue(record.blood_sugar)} unit="" />
                  <Measurement label="Pain score" value={displayValue(record.pain_score)} unit="/10" />
                </div>

                <div className="grid gap-3 border-t p-4 sm:grid-cols-2">
                  <Detail label="Chief complaint" value={record.chief_complaint} />
                  <Detail label="Allergies" value={record.allergies} />
                  <div className="sm:col-span-2">
                    <Detail label="Nursing notes" value={record.nurse_notes} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function Measurement({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="rounded-lg border bg-gray-50 p-3">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 text-lg font-bold text-gray-900">
        {value}
        {value !== "—" && unit ? (
          <span className="ml-1 text-xs font-normal text-gray-500">
            {unit}
          </span>
        ) : null}
      </p>
    </div>
  );
}