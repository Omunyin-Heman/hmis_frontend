"use client";

import { Clock3 } from "lucide-react";

interface Props {
  waiting: number;
}

export default function OPDQueue({
  waiting,
}: Props) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="flex justify-between items-center">

        <div>

          <h2 className="text-xl font-semibold">

            Live OPD Queue

          </h2>

          <p className="text-slate-500">

            Patients waiting

          </p>

        </div>

        <Clock3
          className="text-orange-500"
          size={34}
        />

      </div>

      <div className="mt-8 text-center">

        <div className="text-6xl font-bold text-orange-600">

          {waiting}

        </div>

        <p className="mt-2 text-slate-500">

          Waiting Patients

        </p>

      </div>

    </div>
  );
}