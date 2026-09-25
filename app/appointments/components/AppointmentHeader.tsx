"use client";

import { CalendarDays, CalendarClock } from "lucide-react";

export default function AppointmentHeader() {
  const today = new Date();

  return (
    <div className="rounded-3xl bg-gradient-to-r from-blue-900 via-cyan-800 to-sky-700 p-8 text-white shadow-xl">

      <div className="flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">

        {/* Left Side */}

        <div className="flex items-center gap-5">

          <div className="rounded-3xl bg-white/15 p-5 backdrop-blur">

            <CalendarDays size={42} />

          </div>

          <div>

            <h1 className="text-3xl font-bold tracking-tight">
              Appointment Management
            </h1>

            <p className="mt-2 text-blue-100">
              Enterprise Appointment Scheduling System
            </p>

            <p className="mt-1 text-sm text-blue-200">
              Schedule patient visits, manage clinic queues,
              provider calendars and appointment workflows
              across the hospital.
            </p>

          </div>

        </div>

        {/* Right Side */}

        <div className="grid gap-4 sm:grid-cols-2">

          <div className="rounded-2xl bg-white/10 p-5 backdrop-blur">

            <p className="text-xs uppercase tracking-widest text-blue-200">
              Today's Date
            </p>

            <h2 className="mt-3 text-xl font-bold">
              {today.toLocaleDateString()}
            </h2>

            <p className="mt-1 text-sm text-blue-100">
              Enterprise HMIS
            </p>

          </div>

          <div className="rounded-2xl bg-white/10 p-5 backdrop-blur">

            <div className="flex items-center gap-2">

              <CalendarClock size={20} />

              <p className="text-xs uppercase tracking-widest text-blue-200">
                Scheduling
              </p>

            </div>

            <h2 className="mt-3 text-2xl font-bold">
              Live
            </h2>

            <p className="mt-1 text-sm text-blue-100">
              Appointment Queue
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}