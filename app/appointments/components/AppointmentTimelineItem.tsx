"use client";

import { ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";

interface AppointmentTimelineItemProps {
  time: string;
  title: string;
  user: string;
  description?: string;
  icon?: ReactNode;
}

export default function AppointmentTimelineItem({
  time,
  title,
  user,
  description,
  icon,
}: AppointmentTimelineItemProps) {
  return (
    <div className="flex items-start gap-5 p-6 transition-colors hover:bg-slate-50">

      {/* Timeline Icon */}

      <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">

        {icon ?? <CheckCircle2 size={18} />}

      </div>

      {/* Timeline Content */}

      <div className="flex-1">

        <h3 className="font-semibold text-slate-900">

          {title}

        </h3>

        <p className="mt-1 text-sm text-slate-500">

          {user}

        </p>

        {description && (

          <p className="mt-2 text-sm text-slate-600">

            {description}

          </p>

        )}

      </div>

      {/* Time */}

      <div className="whitespace-nowrap text-sm font-medium text-slate-400">

        {time}

      </div>

    </div>
  );
}