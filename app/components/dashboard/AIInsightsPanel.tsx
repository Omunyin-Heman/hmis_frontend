"use client";

import { BrainCircuit } from "lucide-react";

interface Props {
  alerts: number;
}

export default function AIInsightsPanel({
  alerts,
}: Props) {
  return (
    <div className="rounded-3xl bg-gradient-to-br from-blue-700 to-cyan-500 p-6 text-white shadow-lg">

      <div className="flex items-center justify-between">

        <div>

          <h2 className="text-2xl font-bold">
            AI Clinical Intelligence
          </h2>

          <p className="mt-2 opacity-90">
            Enterprise Clinical Copilot
          </p>

        </div>

        <BrainCircuit size={40} />

      </div>

      <div className="mt-10">

        <h1 className="text-6xl font-bold">
          {alerts}
        </h1>

        <p className="mt-2">
          Active AI Alerts
        </p>

      </div>

      <button className="mt-8 w-full rounded-xl bg-white py-3 font-semibold text-blue-700 hover:bg-slate-100">
        Open AI Copilot
      </button>

    </div>
  );
}