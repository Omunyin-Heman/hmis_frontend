"use client";

import {
  FlaskConical,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  TestTube2,
  Microscope,
  Activity,
  Timer,
} from "lucide-react";

interface DashboardProps {
  pendingOrders?: number;
  specimensCollected?: number;
  completedToday?: number;
  criticalResults?: number;
}

export default function LaboratoryDashboard({
  pendingOrders = 28,
  specimensCollected = 114,
  completedToday = 96,
  criticalResults = 3,
}: DashboardProps) {
  const cards = [
    {
      title: "Pending Orders",
      value: pendingOrders,
      icon: Clock3,
      color: "bg-amber-500",
    },
    {
      title: "Collected Specimens",
      value: specimensCollected,
      icon: TestTube2,
      color: "bg-blue-600",
    },
    {
      title: "Completed Today",
      value: completedToday,
      icon: CheckCircle2,
      color: "bg-emerald-600",
    },
    {
      title: "Critical Results",
      value: criticalResults,
      icon: AlertTriangle,
      color: "bg-red-600",
    },
  ];

  return (
    <div className="space-y-8">

      {/* Header */}

      <div className="rounded-3xl bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-600 p-8 text-white shadow-xl">

        <div className="flex items-center gap-4">

          <div className="rounded-2xl bg-white/20 p-4">

            <Microscope size={34} />

          </div>

          <div>

            <h1 className="text-4xl font-bold">
              Enterprise Laboratory Dashboard
            </h1>

            <p className="mt-2 text-indigo-100">
              Laboratory Information System (LIS)
            </p>

          </div>

        </div>

      </div>

      {/* KPI Cards */}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        {cards.map((card) => {

          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className={`${card.color} rounded-3xl p-6 text-white shadow-lg`}
            >
              <div className="flex items-center justify-between">

                <div>

                  <p className="text-sm opacity-90">
                    {card.title}
                  </p>

                  <h2 className="mt-4 text-5xl font-bold">
                    {card.value}
                  </h2>

                </div>

                <Icon size={42} />

              </div>

            </div>
          );

        })}

      </div>

      {/* Live Status */}

      <div className="grid gap-6 xl:grid-cols-4">

        <StatusCard
          icon={<Activity size={24} />}
          title="Analyzers"
          value="6 Online"
          color="text-green-600"
        />

        <StatusCard
          icon={<Timer size={24} />}
          title="Average TAT"
          value="41 min"
          color="text-blue-600"
        />

        <StatusCard
          icon={<FlaskConical size={24} />}
          title="Quality Control"
          value="Passed"
          color="text-emerald-600"
        />

        <StatusCard
          icon={<AlertTriangle size={24} />}
          title="Critical Alerts"
          value={`${criticalResults} Pending`}
          color="text-red-600"
        />

      </div>

    </div>
  );
}

interface StatusCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  color: string;
}

function StatusCard({
  icon,
  title,
  value,
  color,
}: StatusCardProps) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className={`mb-4 ${color}`}>
        {icon}
      </div>

      <p className="text-sm text-slate-500">
        {title}
      </p>

      <h3 className="mt-2 text-2xl font-bold">
        {value}
      </h3>

    </div>
  );
}