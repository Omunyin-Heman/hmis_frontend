"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Patient } from "@/app/types/patient";

export default function PatientQuickActions({
  patient,
}: {
  patient: Patient;
}) {
  const router = useRouter();

  function bookAppointment() {
    router.push(`/appointments/new?patient=${patient.id}`);
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">

      <button
        type="button"
        onClick={bookAppointment}
        className="rounded-lg bg-green-600 text-white p-3 font-semibold"
      >
        Book Appointment
      </button>

      <Link
        href={`/appointments?patient=${patient.id}`}
        className="rounded-lg bg-blue-600 text-white p-3 text-center font-semibold"
      >
        Appointments
      </Link>

      <Link
        href={`/doctor/encounter?patient=${patient.id}`}
        className="rounded-lg bg-indigo-600 text-white p-3 text-center font-semibold"
      >
        Consultation
      </Link>

      <Link
        href="/laboratory"
        className="rounded-lg bg-orange-600 text-white p-3 text-center font-semibold"
      >
        Laboratory
      </Link>

      <Link
        href="/pharmacy"
        className="rounded-lg bg-purple-600 text-white p-3 text-center font-semibold"
      >
        Pharmacy
      </Link>

      <Link
        href="/finance"
        className="rounded-lg bg-red-600 text-white p-3 text-center font-semibold"
      >
        Billing
      </Link>

      <Link
        href={`/reports?patient=${patient.id}`}
        className="rounded-lg bg-gray-800 text-white p-3 text-center font-semibold"
      >
        History
      </Link>

    </div>
  );
}
