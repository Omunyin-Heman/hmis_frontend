"use client";

import { FlaskConical } from "lucide-react";

interface Props {
  pending: number;
}

export default function LaboratoryPanel({
  pending,
}: Props) {
  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <div className="flex justify-between">

        <div>

          <h2 className="text-xl font-semibold">

            Laboratory

          </h2>

          <p className="text-slate-500">

            Pending Orders

          </p>

        </div>

        <FlaskConical
          className="text-purple-600"
          size={34}
        />

      </div>

      <div className="mt-8 text-5xl font-bold">

        {pending}

      </div>

    </div>
  );
}