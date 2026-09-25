"use client";

import { Search, RotateCcw } from "lucide-react";

import {
  AppointmentPriority,
  AppointmentStatus,
} from "../types";

interface AppointmentFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;

  statusFilter: AppointmentStatus | "All";
  onStatusChange: (
    value: AppointmentStatus | "All"
  ) => void;

  priorityFilter: AppointmentPriority | "All";
  onPriorityChange: (
    value: AppointmentPriority | "All"
  ) => void;

  onClearFilters: () => void;
}

const statusOptions: (AppointmentStatus | "All")[] = [
  "All",
  "scheduled",
  "confirmed",
  "checked_in",
  "waiting",
  "consulting",
  "completed",
  "cancelled",
];

const priorityOptions: (AppointmentPriority | "All")[] = [
  "All",
  "routine",
  "urgent",
  "emergency",
];

function formatLabel(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function AppointmentFilters({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  onClearFilters,
}: AppointmentFiltersProps) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}

      <div className="border-b border-slate-200 px-6 py-5">
        <h2 className="text-lg font-semibold text-slate-900">
          Search & Filters
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Search appointments and narrow results.
        </p>
      </div>

      {/* Filters */}

      <div className="grid gap-5 p-6 lg:grid-cols-4">
        {/* Search */}

        <div className="relative lg:col-span-2">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) =>
              onSearchChange(e.target.value)
            }
            placeholder="Search patient, provider, department..."
            className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Status */}

        <select
          value={statusFilter}
          onChange={(e) =>
            onStatusChange(
              e.target.value as AppointmentStatus | "All"
            )
          }
          className="rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          {statusOptions.map((status) => (
            <option
              key={status}
              value={status}
            >
              {status === "All"
                ? "All Statuses"
                : formatLabel(status)}
            </option>
          ))}
        </select>

        {/* Priority */}

        <select
          value={priorityFilter}
          onChange={(e) =>
            onPriorityChange(
              e.target.value as AppointmentPriority | "All"
            )
          }
          className="rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          {priorityOptions.map((priority) => (
            <option
              key={priority}
              value={priority}
            >
              {priority === "All"
                ? "All Priorities"
                : formatLabel(priority)}
            </option>
          ))}
        </select>
      </div>

      {/* Footer */}

      <div className="flex justify-end border-t border-slate-200 px-6 py-4">
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          <RotateCcw size={16} />
          Clear Filters
        </button>
      </div>
    </div>
  );
}