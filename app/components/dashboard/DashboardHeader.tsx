"use client";

import {
  Bell,
  Search,
  Settings,
  CalendarDays,
} from "lucide-react";

export default function DashboardHeader() {
  const today = new Date().toLocaleDateString("en-KE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

      <div className="flex flex-col gap-6 p-8 lg:flex-row lg:items-center lg:justify-between">

        {/* Left */}

        <div>

          <h1 className="text-4xl font-bold text-slate-800">
            Executive Hospital Command Center
          </h1>

          <p className="mt-2 text-slate-500">
            Enterprise Hospital Intelligence Platform
          </p>

          <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">

            <CalendarDays className="h-4 w-4" />

            <span>{today}</span>

          </div>

        </div>

        {/* Right */}

        <div className="flex items-center gap-4">

          <button className="rounded-xl border border-slate-200 p-3 transition hover:bg-slate-100">
            <Search className="h-5 w-5 text-slate-600" />
          </button>

          <button className="rounded-xl border border-slate-200 p-3 transition hover:bg-slate-100">
            <Bell className="h-5 w-5 text-slate-600" />
          </button>

          <button className="rounded-xl border border-slate-200 p-3 transition hover:bg-slate-100">
            <Settings className="h-5 w-5 text-slate-600" />
          </button>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-2">

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
              H
            </div>

            <div>

              <div className="font-semibold text-slate-700">
                Administrator
              </div>

              <div className="text-sm text-slate-500">
                HMIS Enterprise
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}