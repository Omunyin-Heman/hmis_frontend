"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type Diagnosis = {
  code: string;
  name: string;
};

type Vital = {
  temperature: number;
  pulse_rate: number;
  bp: string;
  spo2: number;
  recorded_at?: string;
};

export default function EncounterTimelinePage() {
  const { encounterId } = useParams();

  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [vitals, setVitals] = useState<Vital | null>(null);

  // =========================
  // FETCH DIAGNOSES
  // =========================
  async function fetchDiagnoses() {
    const res = await fetch(
      `http://localhost:8000/api/v1/clinical/encounters/${encounterId}/diagnoses/`,
      { credentials: "include" }
    );

    const data = await res.json();
    setDiagnoses(data);
  }

  // =========================
  // FETCH VITALS (LATEST)
  // =========================
  async function fetchVitals() {
    const res = await fetch(
      `http://localhost:8000/api/v1/clinical/vitals/${encounterId}/`,
      { credentials: "include" }
    );

    const data = await res.json();
    setVitals(data);
  }

  useEffect(() => {
    fetchDiagnoses();
    fetchVitals();
  }, [encounterId]);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">

      {/* HEADER */}
      <h1 className="text-2xl font-bold mb-6">
        Encounter Timeline #{encounterId}
      </h1>

      {/* =========================
          VITALS SECTION
      ========================= */}
      <div className="bg-gray-800 p-4 rounded mb-4">
        <h2 className="text-lg mb-2">Latest Vitals</h2>

        {vitals ? (
          <div className="grid grid-cols-2 gap-2">
            <p>Temp: {vitals.temperature}</p>
            <p>Pulse: {vitals.pulse_rate}</p>
            <p>BP: {vitals.bp}</p>
            <p>SpO2: {vitals.spo2}</p>
          </div>
        ) : (
          <p>No vitals available</p>
        )}
      </div>

      {/* =========================
          DIAGNOSIS SECTION
      ========================= */}
      <div className="bg-gray-800 p-4 rounded mb-4">
        <h2 className="text-lg mb-2">Diagnoses</h2>

        {diagnoses.length === 0 ? (
          <p>No diagnoses recorded</p>
        ) : (
          diagnoses.map((d, i) => (
            <div key={i} className="p-2 border-b border-gray-700">
              <p className="font-semibold">{d.code}</p>
              <p className="text-sm text-gray-300">{d.name}</p>
            </div>
          ))
        )}
      </div>

      {/* =========================
          TIMELINE (EXTEND LATER)
      ========================= */}
      <div className="bg-gray-800 p-4 rounded">
        <h2 className="text-lg mb-2">Clinical Timeline</h2>

        <p className="text-gray-400">
          (Future: orders, labs, notes, alerts)
        </p>
      </div>

    </div>
  );
}