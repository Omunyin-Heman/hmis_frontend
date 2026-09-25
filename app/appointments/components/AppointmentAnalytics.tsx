"use client";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  UserX,
  TrendingUp,
  Activity,
} from "lucide-react";

interface AppointmentAnalyticsProps {
  totalAppointments: number;
  completedAppointments: number;
  waitingAppointments: number;
  noShows: number;
  averageWaitingTime: number;
  utilization: number;
}

export default function AppointmentAnalytics({
  totalAppointments,
  completedAppointments,
  waitingAppointments,
  noShows,
  averageWaitingTime,
  utilization,
}: AppointmentAnalyticsProps) {
  const completionRate =
    totalAppointments === 0
      ? 0
      : Math.round(
          (completedAppointments /
            totalAppointments) *
            100
        );

  const noShowRate =
    totalAppointments === 0
      ? 0
      : Math.round(
          (noShows /
            totalAppointments) *
            100
        );

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

      {/* HEADER */}

      <div className="border-b border-slate-200 p-6">
        <div className="flex items-center justify-between">

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Appointment Analytics
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Live operational metrics for today&apos;s appointments.
            </p>
          </div>

          <div className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
            Live Dashboard
          </div>

        </div>
      </div>

      {/* KPI CARDS */}

      <div className="grid gap-6 p-6 md:grid-cols-2 xl:grid-cols-3">

        {/* TOTAL */}

        <AnalyticsCard
          title="Total Appointments"
          value={totalAppointments}
          subtitle="Today's bookings"
          icon={
            <CalendarDays
              className="text-blue-600"
              size={26}
            />
          }
          color="blue"
        />

        {/* COMPLETED */}

        <AnalyticsCard
          title="Completed"
          value={completedAppointments}
          subtitle={`${completionRate}% completion`}
          icon={
            <CheckCircle2
              className="text-emerald-600"
              size={26}
            />
          }
          color="emerald"
        />

        {/* WAITING */}

        <AnalyticsCard
          title="Waiting"
          value={waitingAppointments}
          subtitle="Patients awaiting consultation"
          icon={
            <Clock3
              className="text-amber-600"
              size={26}
            />
          }
          color="amber"
        />

        {/* NO SHOWS */}

        <AnalyticsCard
          title="No Shows"
          value={noShows}
          subtitle={`${noShowRate}% of appointments`}
          icon={
            <UserX
              className="text-red-600"
              size={26}
            />
          }
          color="red"
        />

        {/* AVERAGE WAIT */}

        <AnalyticsCard
          title="Average Wait"
          value={`${averageWaitingTime} min`}
          subtitle="Check-in to consultation"
          icon={
            <Activity
              className="text-indigo-600"
              size={26}
            />
          }
          color="indigo"
        />

        {/* UTILIZATION */}

        <AnalyticsCard
          title="Clinic Utilization"
          value={`${utilization}%`}
          subtitle="Provider appointment utilization"
          icon={
            <TrendingUp
              className="text-purple-600"
              size={26}
            />
          }
          color="purple"
        />

      </div>

      {/* FOOTER */}

      <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">

        <div className="flex flex-wrap items-center justify-between gap-4 text-sm">

          <span className="text-slate-600">
            Completion Rate:

            <span className="ml-2 font-semibold text-emerald-600">
              {completionRate}%
            </span>
          </span>

          <span className="text-slate-600">
            Average Wait:

            <span className="ml-2 font-semibold text-amber-600">
              {averageWaitingTime} min
            </span>
          </span>

          <span className="text-slate-600">
            Utilization:

            <span className="ml-2 font-semibold text-indigo-600">
              {utilization}%
            </span>
          </span>

        </div>

      </div>

    </div>
  );
}

interface AnalyticsCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  color:
    | "blue"
    | "emerald"
    | "amber"
    | "red"
    | "indigo"
    | "purple";
}

function AnalyticsCard({
  title,
  value,
  subtitle,
  icon,
  color,
}: AnalyticsCardProps) {
  const colors = {
    blue:
      "bg-blue-50 border-blue-200",

    emerald:
      "bg-emerald-50 border-emerald-200",

    amber:
      "bg-amber-50 border-amber-200",

    red:
      "bg-red-50 border-red-200",

    indigo:
      "bg-indigo-50 border-indigo-200",

    purple:
      "bg-purple-50 border-purple-200",
  };

  return (
    <div
      className={`rounded-2xl border p-5 ${colors[color]}`}
    >
      <div className="mb-5 flex items-center justify-between">
        {icon}
      </div>

      <h3 className="text-sm font-medium text-slate-600">
        {title}
      </h3>

      <p className="mt-2 text-3xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-2 text-sm text-slate-500">
        {subtitle}
      </p>
    </div>
  );
}