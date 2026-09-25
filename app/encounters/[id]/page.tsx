"use client";

import EncounterHeader from "./components/EncounterHeader";
import EncounterWorkspace from "./components/EncounterWorkspace";

export default function EncounterPage() {
  /*
    Temporary encounter object.
    Later this will come from:
    GET /clinical/encounters/:id/
  */

  const encounter = {
    id: 25,

    date: "07 Jul 2026",

    clinic: "General Outpatient",

    clinician: "Dr. Heman",

    status: "In Progress",

    patient: {
      id: 1,

      patient_number: "OP-2026-00025",

      full_name: "John Doe",

      age: 42,

      gender: "Male",
    },
  };

  return (
    <div className="space-y-6 p-6">

      {/* ================= HEADER ================= */}

      <EncounterHeader encounter={encounter} />

      {/* ================= MAIN CONTENT ================= */}

      <div className="grid lg:grid-cols-3 gap-6">

        {/* ==========================================
            LEFT COLUMN
        =========================================== */}

        <div className="lg:col-span-2">

          <EncounterWorkspace
            patientId={encounter.patient.id}
            encounterId={encounter.id}
          />

        </div>

        {/* ==========================================
            RIGHT COLUMN
        =========================================== */}

        <div className="space-y-6">

          {/* Patient Snapshot */}

          <div className="rounded-xl bg-white shadow p-6">

            <h2 className="text-lg font-bold mb-5">
              Patient Snapshot
            </h2>

            <div className="space-y-4">

              <div className="flex justify-between">
                <span className="text-gray-500">
                  Patient Number
                </span>

                <span className="font-medium">
                  {encounter.patient.patient_number}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">
                  Full Name
                </span>

                <span className="font-medium">
                  {encounter.patient.full_name}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">
                  Age
                </span>

                <span className="font-medium">
                  {encounter.patient.age} Years
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">
                  Gender
                </span>

                <span className="font-medium">
                  {encounter.patient.gender}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">
                  Clinic
                </span>

                <span className="font-medium">
                  {encounter.clinic}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">
                  Clinician
                </span>

                <span className="font-medium">
                  {encounter.clinician}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">
                  Status
                </span>

                <span className="font-semibold text-green-600">
                  {encounter.status}
                </span>
              </div>

            </div>

          </div>

          {/* Clinical Summary */}

          <div className="rounded-xl bg-white shadow p-6">

            <h2 className="text-lg font-bold mb-4">
              Clinical Summary
            </h2>

            <div className="space-y-3 text-sm">

              <div>
                <span className="font-semibold">
                  Allergies:
                </span>{" "}
                None Recorded
              </div>

              <div>
                <span className="font-semibold">
                  Active Problems:
                </span>{" "}
                None
              </div>

              <div>
                <span className="font-semibold">
                  Current Medication:
                </span>{" "}
                None
              </div>

              <div>
                <span className="font-semibold">
                  Latest Vitals:
                </span>{" "}
                Stable
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}