"use client";

import {
  CalendarPlus,
  UserPlus,
  CheckCircle2,
  Activity,
  UserRoundCog,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Appointment } from "../types";

interface AppointmentQuickActionsProps {
  selectedAppointment?: Appointment | null;
}

export default function AppointmentQuickActions({
  selectedAppointment = null,
}: AppointmentQuickActionsProps) {
  const router = useRouter();

  const actions = [
    {
      title: "New Appointment",
      description: "Schedule a new patient appointment.",
      icon: CalendarPlus,
      color: "bg-blue-600 hover:bg-blue-700",
      onClick: () => {
        router.push("/appointments/new");
      },
    },

    {
      title: "Walk-In Registration",
      description: "Register today's walk-in patient.",
      icon: UserPlus,
      color: "bg-emerald-600 hover:bg-emerald-700",
      onClick: () => {
        router.push("/appointments/walk-in");
      },
    },

    {
      title: "Patient Check-In",
      description: "Check in an arriving patient.",
      icon: CheckCircle2,
      color: "bg-indigo-600 hover:bg-indigo-700",
      onClick: () => {
        router.push("/appointments/check-in");
      },
    },

    {
      title: "Queue Management",
      description: "Monitor live clinic waiting queues.",
      icon: Activity,
      color: "bg-amber-500 hover:bg-amber-600",
      onClick: () => {
        router.push("/appointments/queue");
      },
    },
  ];

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-900">
          Quick Actions
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Frequently used appointment and scheduling operations.
        </p>
      </div>

      {/* Action Cards */}
      <div className="grid gap-6 p-6 md:grid-cols-2 xl:grid-cols-4">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              type="button"
              onClick={action.onClick}
              className={`rounded-2xl p-6 text-left text-white transition hover:-translate-y-0.5 hover:shadow-lg ${action.color}`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
                <Icon size={30} />
              </div>

              <h3 className="mt-6 text-lg font-semibold">
                {action.title}
              </h3>

              <p className="mt-2 text-sm text-white/90">
                {action.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Appointment Actions */}
      {selectedAppointment && (
        <div className="border-t border-slate-200 bg-slate-50 p-6">
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Selected Appointment
              </p>

              <h3 className="mt-1 text-lg font-bold text-slate-900">
                {selectedAppointment.patient_name ||
                  "Selected Patient"}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Current Doctor:{" "}
                {selectedAppointment.provider_name || "Unassigned"}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                router.push(
                  `/appointments/${selectedAppointment.id}/change-doctor`
                )
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
            >
              <UserRoundCog size={19} />

              Change Doctor
            </button>
          </div>
        </div>
      )}
    </div>
  );
}