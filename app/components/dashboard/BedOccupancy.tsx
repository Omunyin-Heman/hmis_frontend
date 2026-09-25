"use client";

import { BedDouble } from "lucide-react";

interface Props {
  occupied: number;
  total: number;
}

export default function BedOccupancy({
  occupied,
  total,
}: Props) {
  const percentage =
    total === 0 ? 0 : Math.round((occupied / total) * 100);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="flex items-center justify-between">

        <div>

          <h2 className="text-xl font-semibold">
            Bed Occupancy
          </h2>

          <p className="text-slate-500">
            Current inpatient utilization
          </p>

        </div>

        <BedDouble className="text-blue-600" size={36} />

      </div>

      <div className="mt-8">

        <div className="flex justify-between mb-2">

          <span>Occupied</span>

          <span>{occupied}/{total}</span>

        </div>

        <div className="h-4 rounded-full bg-slate-200">

          <div
            className="h-4 rounded-full bg-blue-600"
            style={{
              width: `${percentage}%`,
            }}
          />

        </div>

        <div className="mt-3 text-3xl font-bold text-blue-700">

          {percentage}%

        </div>

      </div>

    </div>
  );
}