"use client";

import {
  Users,
  Bed,
  FlaskConical,
  DollarSign,
  Activity,
  Pill,
  ShieldCheck,
  BrainCircuit,
} from "lucide-react";

import type { DashboardStatistics } from "@/app/types/dashboard";

interface DashboardStatsProps {
  statistics: DashboardStatistics;
}

export default function DashboardStats({
  statistics,
}: DashboardStatsProps) {
  const cards = [
    {
      title: "Patients Today",
      value: statistics.patients_today,
      icon: Users,
      color: "from-blue-600 to-blue-500",
    },
    {
      title: "Active Admissions",
      value: statistics.active_admissions,
      icon: Bed,
      color: "from-emerald-600 to-green-500",
    },
    {
      title: "Pending Lab Orders",
      value: statistics.pending_lab_orders,
      icon: FlaskConical,
      color: "from-purple-600 to-violet-500",
    },
    {
      title: "Today's Revenue",
      value: `KES ${statistics.today_revenue}`,
      icon: DollarSign,
      color: "from-orange-500 to-amber-500",
    },
    {
      title: "Encounters Today",
      value: statistics.encounters_today,
      icon: Activity,
      color: "from-cyan-600 to-sky-500",
    },
    {
      title: "Pending Prescriptions",
      value: statistics.pending_prescriptions,
      icon: Pill,
      color: "from-pink-600 to-rose-500",
    },
    {
      title: "Pending Claims",
      value: statistics.pending_claims,
      icon: ShieldCheck,
      color: "from-teal-600 to-emerald-500",
    },
    {
      title: "AI Clinical Alerts",
      value: statistics.ai_alerts,
      icon: BrainCircuit,
      color: "from-indigo-600 to-blue-500",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className={`rounded-3xl bg-gradient-to-br ${card.color} p-6 text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">
                  {card.title}
                </p>

                <h2 className="mt-4 text-4xl font-bold">
                  {card.value}
                </h2>
              </div>

              <div className="rounded-2xl bg-white/20 p-3 backdrop-blur-sm">
                <Icon size={34} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}