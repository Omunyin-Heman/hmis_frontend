"use client";

export default function DifferentialDiagnosis() {
  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-xl font-bold">
        AI Differential Diagnosis
      </h2>

      <div className="rounded-xl border border-dashed bg-slate-50 p-5 text-center">
        <p className="font-medium text-slate-700">
          No active differential diagnosis
        </p>

        <p className="mt-2 text-sm text-slate-500">
          Differential diagnosis results will appear here when generated
          from an active clinical assessment.
        </p>
      </div>
    </div>
  );
}
