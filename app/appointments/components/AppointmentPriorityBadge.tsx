"use client";

import { AppointmentPriority } from "../types";

interface AppointmentPriorityBadgeProps {
  priority: AppointmentPriority;
}

export default function AppointmentPriorityBadge({
  priority,
}: AppointmentPriorityBadgeProps) {
  const styles: Record<AppointmentPriority, string> = {
    routine: "bg-green-100 text-green-800 border-green-200",
    urgent: "bg-orange-100 text-orange-800 border-orange-200",
    emergency: "bg-red-100 text-red-800 border-red-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[priority]
      }`}
    >
      {priority.replace("_", " ")}
    </span>
  );
}