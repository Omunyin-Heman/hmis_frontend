"use client";

import { useEffect, useState } from "react";
import { getAuditLogs } from "../lib/api";

export default function AuditPage() {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    getAuditLogs().then(setLogs);
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Audit Logs</h1>

      {logs.map((log: any) => (
        <div key={log.id} className="border p-3 rounded mb-2 bg-white">
          <p><b>User:</b> {log.user}</p>
          <p><b>Action:</b> {log.action}</p>
          <p><b>Time:</b> {log.timestamp}</p>
        </div>
      ))}
    </div>
  );
}