"use client";

import {
  CalendarCheck,
  Clock3,
  CheckCircle2,
  UserCheck,
} from "lucide-react";

import StatisticCard from "./StatisticCard";

interface AppointmentDashboardCardsProps {
  totalAppointments: number;
  waitingAppointments: number;
  completedAppointments: number;
  checkedInAppointments: number;
}

export default function AppointmentDashboardCards({
  totalAppointments,
  waitingAppointments,
  completedAppointments,
  checkedInAppointments,
}: AppointmentDashboardCardsProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      <StatisticCard
        title="Total Appointments"
        value={totalAppointments}
        icon={CalendarCheck}
        color="blue"
      />

      <StatisticCard
        title="Waiting"
        value={waitingAppointments}
        icon={Clock3}
        color="amber"
      />

      <StatisticCard
        title="Checked In"
        value={checkedInAppointments}
        icon={UserCheck}
        color="emerald"
      />

      <StatisticCard
        title="Completed"
        value={completedAppointments}
        icon={CheckCircle2}
        color="indigo"
      />
    </div>
  );
}