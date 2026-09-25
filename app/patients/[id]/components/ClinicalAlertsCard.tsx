"use client";

import {
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";

interface ClinicalAlert {
  id: number;
  severity: "HIGH" | "MEDIUM" | "LOW";
  title: string;
  message: string;
  created_at?: string;
}

interface ClinicalAlertsCardProps {
  alerts?: ClinicalAlert[];
}

export default function ClinicalAlertsCard({
  alerts = [],
}: ClinicalAlertsCardProps) {
  function badgeColor(level: ClinicalAlert["severity"]) {
    switch (level) {
      case "HIGH":
        return "bg-red-100 text-red-700 border-red-200";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "LOW":
        return "bg-green-100 text-green-700 border-green-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  }

  function icon(level: ClinicalAlert["severity"]) {
    switch (level) {
      case "HIGH":
        return (
          <AlertTriangle
            size={18}
            className="text-red-600"
          />
        );

      case "MEDIUM":
        return (
          <AlertCircle
            size={18}
            className="text-yellow-600"
          />
        );

      case "LOW":
        return (
          <CheckCircle2
            size={18}
            className="text-green-600"
          />
        );

      default:
        return (
          <ShieldAlert
            size={18}
            className="text-gray-600"
          />
        );
    }
  }

  return (
    <div className="rounded-xl bg-white shadow">

      <div className="flex items-center justify-between border-b px-6 py-4">

        <div>

          <h2 className="text-lg font-bold">
            Clinical Alerts
          </h2>

          <p className="text-sm text-gray-500">
            Important patient safety alerts
          </p>

        </div>

        <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
          {alerts.length}
        </span>

      </div>

      <div className="p-5">

        {alerts.length === 0 ? (

          <div className="flex flex-col items-center justify-center py-8 text-center">

            <CheckCircle2
              size={42}
              className="mb-3 text-green-500"
            />

            <h3 className="font-semibold">
              No Active Alerts
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              No allergies, critical risks or safety alerts detected.
            </p>

          </div>

        ) : (

          <div className="space-y-4">

            {alerts.map((alert) => (

              <div
                key={alert.id}
                className="rounded-lg border p-4 transition hover:shadow-sm"
              >

                <div className="flex items-start justify-between">

                  <div className="flex gap-3">

                    <div className="mt-1">
                      {icon(alert.severity)}
                    </div>

                    <div>

                      <h3 className="font-semibold">
                        {alert.title}
                      </h3>

                      <p className="mt-1 text-sm text-gray-600">
                        {alert.message}
                      </p>

                      {alert.created_at && (
                        <p className="mt-2 text-xs text-gray-400">
                          {alert.created_at}
                        </p>
                      )}

                    </div>

                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${badgeColor(
                      alert.severity
                    )}`}
                  >
                    {alert.severity}
                  </span>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}