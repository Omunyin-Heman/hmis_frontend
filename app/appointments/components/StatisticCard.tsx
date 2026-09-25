"use client";

import { LucideIcon } from "lucide-react";

interface StatisticCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color?: "blue" | "emerald" | "amber" | "indigo" | "red";
  subtitle?: string;
}

export default function StatisticCard({
  title,
  value,
  icon: Icon,
  color = "blue",
  subtitle,
}: StatisticCardProps) {
  const colors = {
    blue: {
      bg: "bg-blue-100",
      text: "text-blue-700",
      border: "border-blue-200",
    },
    emerald: {
      bg: "bg-emerald-100",
      text: "text-emerald-700",
      border: "border-emerald-200",
    },
    amber: {
      bg: "bg-amber-100",
      text: "text-amber-700",
      border: "border-amber-200",
    },
    indigo: {
      bg: "bg-indigo-100",
      text: "text-indigo-700",
      border: "border-indigo-200",
    },
    red: {
      bg: "bg-red-100",
      text: "text-red-700",
      border: "border-red-200",
    },
  };

  const theme = colors[color];

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold text-slate-900">
            {value}
          </h3>

          {subtitle && (
            <p className="mt-2 text-xs text-slate-500">
              {subtitle}
            </p>
          )}
        </div>

        <div
          className={`rounded-2xl border p-4 ${theme.bg} ${theme.text} ${theme.border}`}
        >
          <Icon size={28} strokeWidth={2} />
        </div>
      </div>
    </div>
  );
}