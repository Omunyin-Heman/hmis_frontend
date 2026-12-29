"use client";

export default function CriticalAlerts() {
  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-xl font-bold text-slate-800">
        Critical Hospital Alerts
      </h2>

      <div className="rounded-xl border border-dashed bg-slate-50 p-5 text-center">
        <p className="font-medium text-slate-700">
          No critical hospital alerts
        </p>

        <p className="mt-2 text-sm text-slate-500">
          Critical laboratory, radiology, bed capacity and workflow alerts
          will appear here when detected by the HMIS.
        </p>
      </div>
    </div>
  );
}
