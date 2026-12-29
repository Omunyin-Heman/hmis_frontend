"use client";

export default function AIPatientSummary() {
  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-xl font-bold">
        AI Patient Summary
      </h2>

      <div className="rounded-xl border border-dashed bg-slate-50 p-5 text-center">
        <p className="font-medium text-slate-700">
          No patient selected
        </p>

        <p className="mt-2 text-sm text-slate-500">
          Select an active patient encounter to generate an AI clinical
          summary.
        </p>
      </div>
    </div>
  );
}
