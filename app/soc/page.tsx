"use client";

import { useEffect, useState } from "react";

export default function SOC() {
  const [events, setEvents] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>({});

  // 🔌 WebSocket (REAL-TIME)
  useEffect(() => {
    const ws = new WebSocket("ws://127.0.0.1:8000/ws/security/");

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setEvents((prev) => [data, ...prev]);
    };

    return () => ws.close();
  }, []);

  // 📊 Fetch metrics
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/v1/core/soc/metrics/")
      .then(res => res.json())
      .then(setMetrics)
      .catch(() => console.log("Metrics API not ready"));
  }, []);

  const getColor = (type: string) => {
    if (!type) return "#eee";
    if (type.includes("FAILED")) return "#ffcccc";
    if (type.includes("SUSPICIOUS")) return "#ffe0b3";
    return "#ccffcc";
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>🛡️ HMIS Security Operations Center</h1>

      {/* 📊 METRICS */}
      <div style={{ display: "flex", gap: 20, marginBottom: 20 }}>
        <div>👤 Active Users: {metrics.active_users || 0}</div>
        <div>✅ Logins: {metrics.logins_today || 0}</div>
        <div>❌ Failed: {metrics.failed_logins || 0}</div>
      </div>

      {/* 🚨 EVENTS */}
      <h2>Live Security Events</h2>

      <div>
        {events.map((e, i) => (
          <div
            key={i}
            style={{
              border: "1px solid #ddd",
              marginBottom: 10,
              padding: 10,
              background: getColor(e.type),
            }}
          >
            <strong>{e.type}</strong><br />
            👤 {e.user}<br />
            🌐 {e.ip}<br />
            ⏱ {e.time}
          </div>
        ))}
      </div>
    </div>
  );
}