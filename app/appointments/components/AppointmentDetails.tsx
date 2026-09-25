"use client";

import {
  Calendar,
  Clock,
  User,
  Building2,
  FileText,
  Stethoscope,
  BadgeInfo,
  Hash,
  CreditCard,
} from "lucide-react";

import { Appointment } from "../types";
import AppointmentPriorityBadge from "./AppointmentPriorityBadge";
import AppointmentStatusBadge from "./AppointmentStatusBadge";

interface AppointmentDetailsProps {
  appointment: Appointment | null;
}

export default function AppointmentDetails({
  appointment,
}: AppointmentDetailsProps) {
  if (!appointment) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex h-80 flex-col items-center justify-center text-center">
          <BadgeInfo
            size={54}
            className="mb-4 text-slate-300"
          />

          <h3 className="text-lg font-semibold text-slate-700">
            No Appointment Selected
          </h3>

          <p className="mt-2 max-w-md text-sm text-slate-500">
            Select an appointment from the worklist to view
            complete appointment information.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}

      <div className="border-b border-slate-200 p-6">

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div>

            <h2 className="text-xl font-bold">
              Appointment Details
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Queue #{appointment.queue_number ?? "-"}
            </p>

          </div>

          <div className="flex gap-3">

            <AppointmentStatusBadge
              status={appointment.status}
            />

            <AppointmentPriorityBadge
              priority={appointment.priority}
            />

          </div>

        </div>

      </div>

      {/* Details */}

      <div className="grid gap-6 p-6 lg:grid-cols-2">

        <DetailItem
          icon={<User size={18} />}
          label="Patient"
          value={appointment.patient_name ?? "N/A"} 
        />

        <DetailItem
          icon={<Stethoscope size={18} />}
          label="Provider"
          value={appointment.provider_name || "-"}
        />

        <DetailItem
          icon={<Building2 size={18} />}
          label="Department"
          value={appointment.department_name || "-"}
        />

        <DetailItem
          icon={<Calendar size={18} />}
          label="Appointment Date"
          value={appointment.appointment_date}
        />

        <DetailItem
          icon={<Clock size={18} />}
          label="Appointment Time"
          value={appointment.appointment_time}
        />

        <DetailItem
          icon={<Clock size={18} />}
          label="Duration"
          value={`${appointment.duration} minutes`}
        />

        <DetailItem
          icon={<FileText size={18} />}
          label="Appointment Type"
          value={appointment.appointment_type}
        />

        <DetailItem
          icon={<Hash size={18} />}
          label="Visit Number"
          value={appointment.visit_number}
        />

        <DetailItem
          icon={<Building2 size={18} />}
          label="Clinic Room"
          value={appointment.clinic_room || "-"}
        />

        <DetailItem
          icon={<FileText size={18} />}
          label="Source"
          value={appointment.source}
        />

        <DetailItem
          icon={<CreditCard size={18} />}
          label="Payment Status"
          value={appointment.payment_status}
        />

        <DetailItem
          icon={<Hash size={18} />}
          label="Queue Number"
          value={appointment.queue_number ?? "-"}
        />

      </div>

      {/* Reason */}

      <div className="border-t border-slate-200 p-6">

        <h3 className="mb-3 text-lg font-semibold">
          Reason for Visit
        </h3>

        <div className="rounded-2xl bg-slate-50 p-5 text-slate-700">
          {appointment.reason}
        </div>

      </div>

    </div>
  );
}

interface DetailItemProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}

function DetailItem({
  icon,
  label,
  value,
}: DetailItemProps) {
  return (
    <div className="flex gap-4 rounded-2xl border border-slate-200 p-4">

      <div className="mt-1 text-blue-600">
        {icon}
      </div>

      <div>

        <p className="text-xs uppercase tracking-wide text-slate-500">
          {label}
        </p>

        <p className="mt-1 font-semibold text-slate-900">
          {value}
        </p>

      </div>

    </div>
  );
}