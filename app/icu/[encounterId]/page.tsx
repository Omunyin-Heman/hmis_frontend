"use client";

import { useEffect, useState } from "react";

// ✅ Tell TypeScript what vitals look like
type Vitals = {
  spo2?: number;
  pulse_rate?: number;
  bp?: string;
  temperature?: number;
  spo2_flag?: string;
  bp_flag?: string;
};

export default function ICUPage({
  params,
}: {
  params: { encounterId: string };
}) {
  const { encounterId } = params;

  // ✅ Type your state
  const [vitals, setVitals] = useState<Vitals | null>(null);

  useEffect(() => {
    const socket = new WebSocket(
      `ws://localhost:8000/ws/icu/${encounterId}/`
    );

    socket.onmessage = (e) => {
      const data = JSON.parse(e.data).data;
      setVitals(data);
    };

    return () => socket.close();
  }, [encounterId]);

  // ✅ Prevent undefined access
  if (!vitals) {
    return <div className="p-6 text-white">Loading vitals...</div>;
  }

  return (
    <div className="p-6 bg-black text-white min-h-screen">

      <h1 className="text-2xl mb-4">ICU Monitor</h1>

      <div className="bg-gray-800 p-4 rounded">
        <p>SpO2: {vitals.spo2 ?? "--"}</p>
        <p>Pulse: {vitals.pulse_rate ?? "--"}</p>
        <p>BP: {vitals.bp ?? "--"}</p>
        <p>Temp: {vitals.temperature ?? "--"}</p>
      </div>

      {(vitals.spo2_flag === "CRITICAL" ||
        vitals.bp_flag === "CRISIS") && (
        <div className="text-red-500 mt-4 text-xl">
          🚨 CRITICAL ALERT
        </div>
      )}
    </div>
  );
}