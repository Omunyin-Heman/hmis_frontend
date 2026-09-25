"use client";

import {
  Stethoscope,
  CalendarDays,
  Users,
  Clock,
  MapPin,
} from "lucide-react";

import { useDoctorSchedules } from "@/app/lib/hooks/useDoctorSchedules";
import { DoctorSchedule } from "../types";

export default function ProviderSchedule() {
  const {
    schedules,
    loading,
    error,
  } = useDoctorSchedules();

  if (loading) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        Loading provider schedules...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 shadow-sm text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}

      <div className="border-b border-slate-200 p-6">

        <div className="flex items-center justify-between">

          <div>

            <h2 className="text-xl font-bold text-slate-900">
              Provider Schedule
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Daily provider workload and clinic allocation.
            </p>

          </div>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            {schedules.length} Providers
          </span>

        </div>

      </div>

      {schedules.length === 0 ? (

        <div className="flex h-72 flex-col items-center justify-center">

          <CalendarDays
            size={56}
            className="mb-4 text-slate-300"
          />

          <h3 className="text-lg font-semibold text-slate-700">
            No Provider Schedule
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            No providers have been assigned today.
          </p>

        </div>

      ) : (

        <div className="divide-y divide-slate-200">

          {schedules.map((provider: DoctorSchedule) => (

            <div
              key={provider.id}
              className="flex flex-col gap-6 p-6 transition hover:bg-slate-50 lg:flex-row lg:items-center lg:justify-between"
            >

              <div className="flex items-start gap-4">

                <div className="rounded-2xl bg-indigo-100 p-4">

                  <Stethoscope
                    size={24}
                    className="text-indigo-700"
                  />

                </div>

                <div>

                  <h3 className="text-lg font-semibold">
                    {provider.doctor_name}
                  </h3>

                  <p className="text-sm text-slate-500">
                    {provider.day}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">

                    <span className="flex items-center gap-2">
                      <MapPin size={15} />
                      Doctor #{provider.doctor}
                    </span>

                    <span className="flex items-center gap-2">
                      <Users size={15} />
                      {provider.is_available
                        ? "Available"
                        : "Unavailable"}
                    </span>

                    <span className="flex items-center gap-2">
                      <Clock size={15} />
                      {provider.start_time} - {provider.end_time}
                    </span>

                  </div>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}