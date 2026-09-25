"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { createEncounter } from "@/app/lib/api";

export default function PatientQuickActions({
  patient,
}: {
  patient: any;
}) {
  const router = useRouter();

  async function startEncounter() {
    try {
      const encounter = await createEncounter({
        patient: patient.id,
      });

      router.push(
        `/patients/${patient.id}/triage?encounter=${encounter.id}`
      );
    } catch (err) {
      console.error(err);
      alert("Unable to start encounter");
    }
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">

      <button
        onClick={startEncounter}
        className="rounded-lg bg-green-600 text-white p-3 font-semibold"
      >
        Start Visit
      </button>

      <Link
        href={`/patients/${patient.id}/triage`}
        className="rounded-lg bg-blue-600 text-white p-3 text-center font-semibold"
      >
        Triage
      </Link>

      <Link
        href={`/doctor/encounter`}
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
        href="/reports"
        className="rounded-lg bg-gray-800 text-white p-3 text-center font-semibold"
      >
        History
      </Link>

    </div>
  );
}