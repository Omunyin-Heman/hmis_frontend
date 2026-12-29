"use client";

import { useState } from "react";

import {
  Eye,
  PlayCircle,
  CheckCircle2,
  CalendarDays,
  User,
} from "lucide-react";

import { Appointment } from "../types";
import AppointmentStatusBadge from "./AppointmentStatusBadge";
import AppointmentPriorityBadge from "./AppointmentPriorityBadge";

interface AppointmentTableProps {
  appointments: Appointment[];
  selectedAppointmentId: number | null;

  onSelectAppointment: (id: number) => void;

  onCheckIn: (id: number) => Promise<void>;

  onStartConsultation: (id: number) => Promise<void>;

  onComplete: (id: number) => Promise<void>;
}

export default function AppointmentTable({
  appointments,
  selectedAppointmentId,
  onSelectAppointment,
  onCheckIn,
  onStartConsultation,
  onComplete,
}: AppointmentTableProps) {
  const [busyId, setBusyId] = useState<number | null>(null);

  async function execute(
    id: number,
    action: () => Promise<void>
  ) {
    try {
      setBusyId(id);
      await action();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}

      <div className="border-b border-slate-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">
              Appointment Worklist
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Enterprise patient appointment schedule.
            </p>
          </div>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            {appointments.length} Appointments
          </span>
        </div>
      </div>

      {/* Table */}

      <div className="overflow-x-auto">

        <table className="min-w-full">

          <thead className="bg-slate-100">
            <tr className="text-left text-sm font-semibold text-slate-700">
              <th className="px-6 py-4">Queue</th>
              <th className="px-6 py-4">Time</th>
              <th className="px-6 py-4">Patient</th>
              <th className="px-6 py-4">Provider</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Priority</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-center">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>

            {appointments.map((appointment) => {

              const busy = busyId === appointment.id;

              return (
                <tr
                  key={appointment.id}
                  className={`border-t transition hover:bg-slate-50 ${
                    selectedAppointmentId === appointment.id
                      ? "bg-blue-50"
                      : ""
                  }`}
                >

                  {/* Queue */}

                  <td className="px-6 py-5">
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
                      #{appointment.queue_number ?? "-"}
                    </span>
                  </td>

                  {/* Time */}

                  <td className="px-6 py-5">

                    <div className="flex items-center gap-3">

                      <CalendarDays
                        size={18}
                        className="text-blue-600"
                      />

                      <div>
                        <p className="font-semibold">
                          {appointment.appointment_time}
                        </p>

                        <p className="text-xs text-slate-500">
                          {appointment.appointment_date}
                        </p>
                      </div>

                    </div>

                  </td>

                  {/* Patient */}

                  <td className="px-6 py-5">

                    <div className="flex items-center gap-3">

                      <div className="rounded-full bg-slate-100 p-2">
                        <User
                          size={18}
                          className="text-slate-600"
                        />
                      </div>

                      <div>
                        <p className="font-semibold">
                          {appointment.patient_name}
                        </p>
                      </div>

                    </div>

                  </td>

                  {/* Provider */}

                  <td className="px-6 py-5">
                    {appointment.provider_name || "-"}
                  </td>

                  {/* Department */}

                  <td className="px-6 py-5">
                    {appointment.department_name || "-"}
                  </td>

                  {/* Type */}

                  <td className="px-6 py-5">
                    <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {appointment.appointment_type}
                    </span>
                  </td>

                  {/* Priority */}

                  <td className="px-6 py-5">
                    <AppointmentPriorityBadge
                      priority={appointment.priority}
                    />
                  </td>

                  {/* Status */}

                  <td className="px-6 py-5">
                    <AppointmentStatusBadge
                      status={appointment.status}
                    />
                  </td>

                  {/* Actions */}

                  <td className="px-6 py-5">

                    <div className="flex justify-center gap-2">

                      {/* View */}

                      <button
                        onClick={() =>
                          onSelectAppointment(appointment.id)
                        }
                        className="rounded-xl border border-blue-200 bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                      >
                        <Eye size={18} />
                      </button>

                      {/* Scheduled */}

                      {appointment.status === "scheduled" && (
                        <button
                          disabled={busy}
                          onClick={() =>
                            execute(
                              appointment.id,
                              () => onCheckIn(appointment.id)
                            )
                          }
                          className="rounded-xl border border-green-200 bg-green-50 p-2 text-green-700 hover:bg-green-100 disabled:opacity-50"
                        >
                          <PlayCircle size={18} />
                        </button>
                      )}

                      {/* Checked In */}

                      {/* Checked In */}

                      {appointment.status === "checked_in" && (
                        <button
                          disabled={busy}
                          onClick={() =>
                            execute(
                              appointment.id,
                              () =>
                                onStartConsultation(
                                  appointment.id
                                )
                            )
                          }
                          className="flex items-center gap-2 rounded-xl border border-yellow-200 bg-yellow-50 px-3 py-2 text-sm font-medium text-yellow-700 hover:bg-yellow-100 disabled:opacity-50"
                        >
                          <PlayCircle size={18} />

                          <span>
                            {busy ? "Starting..." : "Start Consultation"}
                          </span>
                        </button>
                      )}

                      {/* Consulting */}

                      {appointment.status === "consulting" && (
                        <button
                          disabled={busy}
                          onClick={() =>
                            execute(
                              appointment.id,
                              () => onComplete(appointment.id)
                            )
                          }
                          className="rounded-xl border border-indigo-200 bg-indigo-50 p-2 text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                        >
                          <CheckCircle2 size={18} />
                        </button>
                      )}

                    </div>

                  </td>

                </tr>
              );
            })}

          </tbody>

        </table>

        {appointments.length === 0 && (

          <div className="flex flex-col items-center justify-center py-20">

            <CalendarDays
              size={60}
              className="mb-4 text-slate-300"
            />

            <h3 className="text-lg font-semibold text-slate-700">
              No Appointments Found
            </h3>

            <p className="mt-2 text-slate-500">
              No appointments match the current filters.
            </p>

          </div>

        )}

      </div>

    </div>
  );
}
