"use client";

import React from "react";

interface AppointmentDetailCardProps {
  label: string;
  value: React.ReactNode;
}

export default function AppointmentDetailCard({
  label,
  value,
}: AppointmentDetailCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>

      <div className="mt-3 text-base font-semibold text-slate-900">
        {value}
      </div>
    </div>
  );
}