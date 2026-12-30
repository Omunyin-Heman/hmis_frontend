"use client";

import {
  Heart,
  Thermometer,
  Activity,
  Droplets,
  Weight,
  Wind,
  TrendingUp,
  Gauge,
  RefreshCw,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";

import { getPatientVitalsChart } from "@/app/lib/api";

interface VitalTrend {
  id: number;
  date: string;
  systolic: number | null;
  diastolic: number | null;
  pulse: number | null;
  temperature: number | null;
  spo2: number | null;
  respiratory_rate: number | null;
  weight: number | null;
  height: number | null;
  bmi: number | null;
  blood_sugar: number | null;
  pain_score: number | null;
}

interface Props {
  patientId: number;
}

export default function VitalTrendCard({
  patientId,
}: Props) {
  const [vitals, setVitals] = useState<VitalTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadVitals = useCallback(async (active: () => boolean = () => true) => {
    try {
      const data = await getPatientVitalsChart(patientId);

      if (!active()) return;

      setError(null);
      setVitals(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load patient vital trends:", err);

      if (!active()) return;

      setVitals([]);
      setError("Unable to load vital observations.");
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

  /*
   * ======================================================
   * LOADING
   * ======================================================
   */

  if (loading) {
    return (
      <div className="rounded-xl bg-white shadow">

        <div className="border-b px-6 py-5">

          <h2 className="text-lg font-bold">
            Vital Trends
          </h2>

          <p className="text-sm text-gray-500">
            Latest patient observations
          </p>

        </div>

        <div className="flex items-center justify-center py-12 text-gray-500">
          Loading vital observations...
        </div>

      </div>
    );
  }

  /*
   * ======================================================
   * ERROR
   * ======================================================
   */

  if (error) {
    return (
      <div className="rounded-xl bg-white shadow">

        <div className="border-b px-6 py-5 flex items-center justify-between">

          <div>

            <h2 className="text-lg font-bold">
              Vital Trends
            </h2>

            <p className="text-sm text-gray-500">
              Latest patient observations
            </p>

          </div>

          <button
            onClick={() => {
              setLoading(true);
              void loadVitals();
            }}
            className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
          >
            <RefreshCw size={16} />
            Retry
          </button>

        </div>

        <div className="px-6 py-10 text-center text-red-500">
          {error}
        </div>

      </div>
    );
  }

  /*
   * ======================================================
   * EMPTY STATE
   * ======================================================
   */

  if (vitals.length === 0) {
    return (
      <div className="rounded-xl bg-white shadow">

        <div className="border-b px-6 py-5 flex items-center justify-between">

          <div>

            <h2 className="text-lg font-bold">
              Vital Trends
            </h2>

            <p className="text-sm text-gray-500">
              Latest patient observations
            </p>

          </div>

          <TrendingUp
            className="text-blue-700"
            size={24}
          />

        </div>

        <div className="px-6 py-10 text-center text-gray-500">
          No vital observations recorded for this patient.
        </div>

      </div>
    );
  }

  /*
   * ======================================================
   * LATEST VITAL
   * ======================================================
   */

  const latest = vitals[vitals.length - 1];

  /*
   * ======================================================
   * TREND CHANGE
   * ======================================================
   */

  const previous =
    vitals.length > 1
      ? vitals[vitals.length - 2]
      : null;

  function getChange(
    current: number | null,
    previousValue: number | null
  ) {
    if (
      current == null ||
      previousValue == null
    ) {
      return null;
    }

    return Number(
      (current - previousValue).toFixed(2)
    );
  }

  const weightChange = getChange(
    latest.weight,
    previous?.weight ?? null
  );

  const bmiChange = getChange(
    latest.bmi,
    previous?.bmi ?? null
  );

  const pulseChange = getChange(
    latest.pulse,
    previous?.pulse ?? null
  );

  /*
   * ======================================================
   * MAIN CARD
   * ======================================================
   */

  return (
    <div className="rounded-xl bg-white shadow">

      {/* HEADER */}

      <div className="border-b px-6 py-5 flex items-center justify-between">

        <div>

          <h2 className="text-lg font-bold">
            Vital Trends
          </h2>

          <p className="text-sm text-gray-500">
            Latest patient observations
          </p>

        </div>

        <button
          onClick={() => {
              setLoading(true);
              void loadVitals();
            }}
          title="Refresh vitals"
          className="text-blue-700 hover:text-blue-900"
        >
          <RefreshCw size={20} />
        </button>

      </div>

      {/* LATEST OBSERVATIONS */}

      <div className="grid grid-cols-2 gap-4 p-5">

        <VitalBox
          icon={<Heart size={20} />}
          label="Blood Pressure"
          value={
            latest.systolic != null &&
            latest.diastolic != null
              ? `${latest.systolic}/${latest.diastolic}`
              : "N/A"
          }
          unit="mmHg"
          color="text-red-600"
        />

        <VitalBox
          icon={<Activity size={20} />}
          label="Pulse"
          value={
            latest.pulse != null
              ? latest.pulse
              : "N/A"
          }
          unit="bpm"
          color="text-green-600"
          change={pulseChange}
        />

        <VitalBox
          icon={<Thermometer size={20} />}
          label="Temperature"
          value={
            latest.temperature != null
              ? latest.temperature
              : "N/A"
          }
          unit="°C"
          color="text-orange-600"
        />

        <VitalBox
          icon={<Droplets size={20} />}
          label="SpO₂"
          value={
            latest.spo2 != null
              ? latest.spo2
              : "N/A"
          }
          unit="%"
          color="text-blue-600"
        />

        <VitalBox
          icon={<Wind size={20} />}
          label="Respiratory Rate"
          value={
            latest.respiratory_rate != null
              ? latest.respiratory_rate
              : "N/A"
          }
          unit="/min"
          color="text-purple-600"
        />

        <VitalBox
          icon={<Weight size={20} />}
          label="Weight"
          value={
            latest.weight != null
              ? latest.weight
              : "N/A"
          }
          unit="kg"
          color="text-indigo-600"
          change={weightChange}
        />

      </div>

      {/* BMI / BLOOD SUGAR */}

      <div className="grid grid-cols-2 gap-4 border-t px-5 py-5">

        <div className="rounded-lg bg-gray-50 p-4">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-2">

              <Gauge
                size={20}
                className="text-blue-600"
              />

              <span className="font-medium">
                BMI
              </span>

            </div>

            <span className="font-bold text-blue-700">
              {latest.bmi != null
                ? latest.bmi
                : "N/A"}
            </span>

          </div>

          {bmiChange !== null && (
            <p className="mt-2 text-xs text-gray-500">
              Previous:{" "}
              {previous?.bmi}
            </p>
          )}

        </div>

        <div className="rounded-lg bg-gray-50 p-4">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-2">

              <Droplets
                size={20}
                className="text-orange-600"
              />

              <span className="font-medium">
                Blood Sugar
              </span>

            </div>

            <span className="font-bold text-orange-700">
              {latest.blood_sugar != null
                ? latest.blood_sugar
                : "N/A"}
            </span>

          </div>

          <p className="mt-2 text-xs text-gray-500">
            Latest recorded value
          </p>

        </div>

      </div>

      {/* RECORD COUNT */}

      <div className="border-t px-6 py-4 flex items-center justify-between">

        <div>

          <p className="text-xs text-gray-500">
            Vital observations
          </p>

          <p className="text-sm font-semibold text-gray-700">
            {vitals.length}{" "}
            {vitals.length === 1
              ? "record"
              : "records"}
          </p>

        </div>

        <div className="text-right">

          <p className="text-xs text-gray-500">
            Last recorded
          </p>

          <p className="text-sm font-medium text-gray-700">
            {new Date(
              latest.date
            ).toLocaleString()}
          </p>

        </div>

      </div>

    </div>
  );
}

interface VitalBoxProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  unit: string;
  color: string;
  change?: number | null;
}

function VitalBox({
  icon,
  label,
  value,
  unit,
  color,
  change,
}: VitalBoxProps) {
  return (
    <div className="rounded-lg border p-4">

      <div className="flex items-center gap-2 text-gray-500">

        {icon}

        <span className="text-sm">
          {label}
        </span>

      </div>

      <div
        className={`mt-3 text-2xl font-bold ${color}`}
      >
        {value}
      </div>

      <div className="text-xs text-gray-400">
        {unit}
      </div>

      {change !== null &&
        change !== undefined && (
          <div className="mt-2 text-xs text-gray-500">
            {change > 0
              ? `↑ ${change}`
              : change < 0
              ? `↓ ${Math.abs(change)}`
              : "No change"}
          </div>
        )}

    </div>
  );
}