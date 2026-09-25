"use client";

import { AlertTriangle } from "lucide-react";

interface Alert {
  title: string;
  message: string;
  level: string;
}

interface Props {
  alerts: Alert[];
}

export default function AlertsPanel({
  alerts,
}: Props) {
  return (
    <div className="rounded-3xl border border-red-200 bg-red-50 p-6">

      <div className="mb-6 flex items-center gap-3">

        <AlertTriangle
          className="text-red-600"
          size={30}
        />

        <h2 className="text-2xl font-semibold text-red-700">
          Clinical Alerts
        </h2>

      </div>

      <div className="space-y-5">

        {alerts.length === 0 && (
          <p className="text-slate-500">
            No active alerts.
          </p>
        )}

        {alerts.map((alert, index) => (
          <div
            key={index}
            className="rounded-xl border border-red-200 bg-white p-4"
          >
            <div className="font-semibold text-red-700">
              {alert.title}
            </div>

            <div className="mt-1 text-sm text-slate-600">
              {alert.message}
            </div>
          </div>
        ))}

      </div>

    </div>
  );
}