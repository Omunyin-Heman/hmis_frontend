"use client";

import {
  Clock3,
  UserRound,
  Stethoscope,
  AlertTriangle,
} from "lucide-react";

type QueueItem = {
  department: string;
  waiting: number;
  serving: number;
  average_wait: string;
};

const queues: QueueItem[] = [
  {
    department: "Outpatient",
    waiting: 24,
    serving: 3,
    average_wait: "18 min",
  },
  {
    department: "Emergency",
    waiting: 7,
    serving: 4,
    average_wait: "6 min",
  },
  {
    department: "Maternity",
    waiting: 9,
    serving: 2,
    average_wait: "14 min",
  },
  {
    department: "Dental",
    waiting: 5,
    serving: 1,
    average_wait: "10 min",
  },
];

export default function QueueMonitor() {
  return (
    <div className="enterprise-card p-6">

      <div className="flex items-center justify-between mb-6">

        <div className="flex items-center gap-3">

          <Clock3 className="text-blue-600" />

          <h2 className="text-2xl font-bold">
            Live Queue Monitor
          </h2>

        </div>

        <span className="text-green-600 font-semibold">
          Live
        </span>

      </div>

      <div className="space-y-4">

        {queues.map((queue) => (

          <div
            key={queue.department}
            className="rounded-2xl border border-slate-200 p-4 hover:bg-slate-50 transition"
          >

            <div className="flex justify-between">

              <div>

                <h3 className="font-semibold text-lg">

                  {queue.department}

                </h3>

                <p className="text-sm text-slate-500">

                  Average Wait: {queue.average_wait}

                </p>

              </div>

              <AlertTriangle className="text-orange-500" />

            </div>

            <div className="grid grid-cols-2 gap-4 mt-5">

              <div className="rounded-xl bg-red-50 p-3">

                <div className="flex items-center gap-2">

                  <UserRound className="text-red-600" size={18} />

                  <span>Waiting</span>

                </div>

                <div className="text-3xl font-bold mt-2">

                  {queue.waiting}

                </div>

              </div>

              <div className="rounded-xl bg-green-50 p-3">

                <div className="flex items-center gap-2">

                  <Stethoscope className="text-green-600" size={18} />

                  <span>Serving</span>

                </div>

                <div className="text-3xl font-bold mt-2">

                  {queue.serving}

                </div>

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}