"use client";

import {
  Users,
  Clock3,
  CheckCircle2,
  Activity,
} from "lucide-react";

import { Appointment } from "../types";

interface QueueManagementProps {
  appointments: Appointment[];
}

export default function QueueManagement({
  appointments,
}: QueueManagementProps) {
  const departments = Array.from(
    new Set(
      appointments.map(
        (a) => a.department_name || "General"
      )
    )
  );

  const queues = departments.map((department) => {
    const deptAppointments = appointments.filter(
      (a) =>
        (a.department_name || "General") === department
    );

    return {
      department,

      waiting: deptAppointments.filter(
        (a) =>
          a.status === "waiting"
      ).length,

      checkedIn: deptAppointments.filter(
        (a) =>
          a.status === "checked_in"
      ).length,

      consulting: deptAppointments.filter(
        (a) =>
          a.status === "consulting"
      ).length,

      completed: deptAppointments.filter(
        (a) =>
          a.status === "completed"
      ).length,
    };
  });

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

      <div className="border-b border-slate-200 p-6">

        <div className="flex items-center justify-between">

          <div>

            <h2 className="text-xl font-bold">
              Queue Management
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Live clinic queue monitoring.
            </p>

          </div>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            {queues.length} Departments
          </span>

        </div>

      </div>

      {queues.length === 0 ? (

        <div className="flex h-72 flex-col items-center justify-center">

          <Users
            size={60}
            className="mb-4 text-slate-300"
          />

          <h3 className="text-lg font-semibold">
            No Queue Data
          </h3>

          <p className="text-sm text-slate-500">
            No appointments available.
          </p>

        </div>

      ) : (

        <div className="divide-y divide-slate-200">

          {queues.map((queue) => {

            const total =
              queue.waiting +
              queue.checkedIn +
              queue.consulting +
              queue.completed;

            const completion =
              total === 0
                ? 0
                : Math.round(
                    (queue.completed / total) * 100
                  );

            return (

              <div
                key={queue.department}
                className="p-6"
              >

                <div className="mb-6 flex items-center justify-between">

                  <div>

                    <h3 className="text-lg font-semibold">
                      {queue.department}
                    </h3>

                    <p className="text-sm text-slate-500">
                      Current Queue
                    </p>

                  </div>

                  <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold">

                    {total} Patients

                  </div>

                </div>

                <div className="grid gap-5 md:grid-cols-4">

                  <Card
                    icon={<Clock3 size={22} />}
                    color="amber"
                    title="Waiting"
                    value={queue.waiting}
                  />

                  <Card
                    icon={<Users size={22} />}
                    color="blue"
                    title="Checked In"
                    value={queue.checkedIn}
                  />

                  <Card
                    icon={<Activity size={22} />}
                    color="purple"
                    title="Consulting"
                    value={queue.consulting}
                  />

                  <Card
                    icon={<CheckCircle2 size={22} />}
                    color="emerald"
                    title="Completed"
                    value={queue.completed}
                  />

                </div>

                <div className="mt-6">

                  <div className="mb-2 flex justify-between text-sm">

                    <span>
                      Completion
                    </span>

                    <span>
                      {completion}%
                    </span>

                  </div>

                  <div className="h-3 rounded-full bg-slate-200">

                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{
                        width: `${completion}%`,
                      }}
                    />

                  </div>

                </div>

              </div>

            );
          })}

        </div>

      )}

    </div>
  );
}

interface CardProps {
  icon: React.ReactNode;
  value: number;
  title: string;
  color:
    | "amber"
    | "blue"
    | "purple"
    | "emerald";
}

function Card({
  icon,
  value,
  title,
  color,
}: CardProps) {
  const colors = {
    amber:
      "border-amber-200 bg-amber-50 text-amber-700",
    blue:
      "border-blue-200 bg-blue-50 text-blue-700",
    purple:
      "border-purple-200 bg-purple-50 text-purple-700",
    emerald:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
  };

  return (
    <div
      className={`rounded-2xl border p-5 ${colors[color]}`}
    >
      <div className="mb-3">
        {icon}
      </div>

      <p className="text-3xl font-bold">
        {value}
      </p>

      <p className="mt-1 text-sm">
        {title}
      </p>
    </div>
  );
}