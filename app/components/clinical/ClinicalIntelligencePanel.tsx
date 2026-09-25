"use client";

import { useEffect, useState } from "react";

type Alert = {
  message: string;
};

type Props = {
  encounterId: number;
};

export default function ClinicalIntelligencePanel({ encounterId }: Props) {
  const [score, setScore] = useState<number>(0);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    const socket = new WebSocket(
      `ws://localhost:8000/ws/icu/${encounterId}/`
    );

    socket.onmessage = (e) => {
      const msg = JSON.parse(e.data);

      if (msg.data.type === "SCORE") {
        setScore(msg.data.data.score);
      }

      if (msg.data.type === "ALERT") {
        setAlerts((prev) => [msg.data.data as Alert, ...prev]);
      }
    };

    return () => socket.close();
  }, [encounterId]);

  return (
    <div className="bg-gray-900 p-4 rounded text-white">
      <h2 className="text-lg mb-3">Clinical Intelligence</h2>

      <p>NEWS2 Score: {score}</p>

      <div className="mt-3">
        {alerts.map((a, i) => (
          <div key={i} className="text-red-400">
            ⚠ {a.message}
          </div>
        ))}
      </div>
    </div>
  );
}