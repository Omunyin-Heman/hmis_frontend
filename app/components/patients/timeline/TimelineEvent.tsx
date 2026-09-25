"use client";

import {
  Calendar,
  Clock,
  User,
  ChevronRight,
} from "lucide-react";

interface TimelineEventProps {
  title: string;
  subtitle?: string;
  description?: string;
  date: string;
  time?: string;
  icon?: React.ReactNode;
  color?: string;
  children?: React.ReactNode;
}

export default function TimelineEvent({
  title,
  subtitle,
  description,
  date,
  time,
  icon,
  color = "bg-blue-600",
  children,
}: TimelineEventProps) {
  return (
    <div className="relative flex gap-6">

      {/* Timeline Line */}

      <div className="flex flex-col items-center">

        <div
          className={`h-12 w-12 rounded-full ${color} flex items-center justify-center text-white shadow-lg`}
        >
          {icon ?? <Calendar size={20} />}
        </div>

        <div className="mt-1 w-px flex-1 bg-slate-300" />

      </div>

      {/* Content */}

      <div className="flex-1 rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">

          <div>

            <h3 className="text-lg font-semibold text-slate-800">
              {title}
            </h3>

            {subtitle && (
              <p className="mt-1 text-sm text-slate-500">
                {subtitle}
              </p>
            )}

          </div>

          <ChevronRight className="text-slate-400" />

        </div>

        <div className="space-y-4 p-6">

          {description && (
            <p className="text-slate-700">
              {description}
            </p>
          )}

          {children}

          <div className="flex flex-wrap gap-6 border-t border-slate-100 pt-4 text-sm text-slate-500">

            <div className="flex items-center gap-2">

              <Calendar size={16} />

              {date}

            </div>

            {time && (
              <div className="flex items-center gap-2">

                <Clock size={16} />

                {time}

              </div>
            )}

            <div className="flex items-center gap-2">

              <User size={16} />

              Recorded in HMIS

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}