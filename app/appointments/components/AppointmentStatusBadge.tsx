"use client";

import { AppointmentStatus } from "../types";

interface AppointmentStatusBadgeProps {
  status: AppointmentStatus;
}

export default function AppointmentStatusBadge({
  status,
}: AppointmentStatusBadgeProps) {
  const styles: Record<AppointmentStatus, string> = {
    scheduled: "bg-blue-100 text-blue-800 border-blue-200",
    confirmed: "bg-indigo-100 text-indigo-800 border-indigo-200",
    checked_in: "bg-cyan-100 text-cyan-800 border-cyan-200",
    waiting: "bg-yellow-100 text-yellow-800 border-yellow-200",
    consulting: "bg-purple-100 text-purple-800 border-purple-200",
    completed: "bg-green-100 text-green-800 border-green-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
    no_show: "bg-gray-100 text-gray-800 border-gray-200",
    rescheduled: "bg-orange-100 text-orange-800 border-orange-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[status]
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}