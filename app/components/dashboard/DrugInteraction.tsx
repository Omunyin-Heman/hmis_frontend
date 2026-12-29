"use client";

export default function DrugInteraction() {
  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">
      <h2 className="mb-6 text-xl font-bold">
        Drug Interaction Monitor
      </h2>

      <div className="rounded-xl border border-dashed bg-slate-50 p-5 text-center">
        <p className="font-medium text-slate-700">
          No active drug interactions
        </p>

        <p className="mt-2 text-sm text-slate-500">
          Medication interaction alerts will appear here when detected
          from active prescriptions.
        </p>
      </div>
    </div>
  );
}
