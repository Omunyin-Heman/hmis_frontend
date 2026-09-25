"use client";

import { ScanLine } from "lucide-react";

interface Props {
  pending: number;
}

export default function RadiologyPanel({
  pending,
}: Props) {
  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <div className="flex justify-between">

        <div>

          <h2 className="text-xl font-semibold">

            Radiology

          </h2>

          <p className="text-slate-500">

            Pending Imaging

          </p>

        </div>

        <ScanLine
          className="text-cyan-600"
          size={34}
        />

      </div>

      <div className="mt-8 text-5xl font-bold">

        {pending}

      </div>

    </div>
  );
}