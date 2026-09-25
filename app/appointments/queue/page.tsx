"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAppointments } from "@/app/lib/hooks/useAppointments";
import QueueManagement from "../components/QueueManagement";

export default function AppointmentQueuePage() {
  const router = useRouter();

  const {
    appointments,
    loading,
    error,
  } = useAppointments();

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2
            size={22}
            className="animate-spin"
          />
          Loading clinic queues...
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      <div className="flex items-center gap-4">

        <button
          type="button"
          onClick={() => router.push("/appointments")}
          className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600 transition hover:bg-slate-50"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Queue Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor live clinic waiting queues.
          </p>
        </div>

      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <QueueManagement
        appointments={appointments}
      />

    </div>
  );
}