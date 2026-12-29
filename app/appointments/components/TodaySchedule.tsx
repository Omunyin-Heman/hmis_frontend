"use client";

import {
  CalendarDays,
  Clock3,
  User,
  Stethoscope,
  Hash,
} from "lucide-react";

import { Appointment } from "../types";
import AppointmentStatusBadge from "./AppointmentStatusBadge";
import AppointmentPriorityBadge from "./AppointmentPriorityBadge";

interface TodayScheduleProps {
  appointments: Appointment[];
  onSelectAppointment?: (id: number) => void;
  onCheckIn?: (id: number) => void;
}

export default function TodaySchedule({
  appointments,
  onSelectAppointment,
  onCheckIn,
}: TodayScheduleProps) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}

      <div className="border-b border-slate-200 p-6">

        <div className="flex items-center justify-between">

          <div>

            <h2 className="text-xl font-bold">
              Today's Schedule
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Scheduled patient appointments for today.
            </p>

          </div>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            {appointments.length} Appointments
          </span>

        </div>

      </div>

      {/* Schedule */}

      <div className="divide-y divide-slate-200">

        {appointments.length === 0 ? (

          <div className="flex flex-col items-center justify-center py-20">

            <CalendarDays
              size={60}
              className="mb-4 text-slate-300"
            />

            <h3 className="text-lg font-semibold text-slate-700">
              No Appointments Scheduled
            </h3>

            <p className="mt-2 text-slate-500">
              There are no appointments available for today.
            </p>

          </div>

        ) : (

          appointments.map((appointment) => (

            <div
              key={appointment.id}
              className="flex flex-col gap-6 p-6 transition hover:bg-slate-50 lg:flex-row lg:items-center lg:justify-between"
            >

              {/* Left */}

              <div className="flex items-start gap-4">

                <div className="rounded-2xl bg-blue-100 p-3">

                  <Clock3
                    size={22}
                    className="text-blue-700"
                  />

                </div>

                <div>

                  <div className="flex flex-wrap items-center gap-3">

                    <h3 className="text-lg font-semibold">
                      {appointment.patient_name}
                    </h3>

                    <AppointmentPriorityBadge
                      priority={appointment.priority}
                    />

                    <AppointmentStatusBadge
                      status={appointment.status}
                    />

                  </div>

                  <div className="mt-3 space-y-2">

                    <div className="flex items-center gap-2 text-sm text-slate-600">

                      <Clock3 size={16} />

                      {appointment.appointment_time}

                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">

                      <CalendarDays size={16} />

                      {appointment.appointment_date}

                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">

                      <Stethoscope size={16} />

                      {appointment.provider_name || "-"}

                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">

                      <User size={16} />

                      {appointment.department_name || "-"}

                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">

                      <Hash size={16} />

                      Queue #{appointment.queue_number ?? "-"}

                    </div>

                  </div>

                </div>

              </div>

              {/* Right */}

              <div className="flex gap-3">

                <button
                  type="button"
                  onClick={() =>
                    onSelectAppointment?.(appointment.id)
                  }
                  className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  View
                </button>

                <button
                  type="button"
                  onClick={() => {
                    console.log("TODAY SCHEDULE CHECK-IN CLICKED", appointment.id);
                    onCheckIn?.(appointment.id);
                  }}
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  Check In
                </button>

              </div>

            </div>

          ))

        )}

      </div>

    </div>
  );
}


