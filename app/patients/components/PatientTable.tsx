"use client";

import Link from "next/link";
import type { Patient } from "@/app/types/patient";

interface Props {
  patients: Patient[];
}

export default function PatientTable({ patients }: Props) {
  const calculateAge = (dob?: string): string | number => {
    if (!dob) return "—";

    const birth = new Date(dob);
    const today = new Date();

    let age = today.getFullYear() - birth.getFullYear();

    const monthDiff = today.getMonth() - birth.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }

    return age;
  };

  const formatDate = (date?: string): string => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getYear = (date?: string): string | number => {
    if (!date) return "—";

    return new Date(date).getFullYear();
  };

  return (
    <div className="bg-white rounded-2xl shadow overflow-x-auto">
      <table className="min-w-full">

        <thead className="bg-slate-100">
          <tr>
            <th className="p-4 text-left">Patient No.</th>
            <th className="p-4 text-left">Full Name</th>
            <th className="p-4 text-left">Date of Birth</th>
            <th className="p-4 text-left">Age</th>
            <th className="p-4 text-left">Gender</th>
            <th className="p-4 text-left">Phone</th>
            <th className="p-4 text-left">National ID</th>
            <th className="p-4 text-left">Registered</th>
            <th className="p-4 text-left">Year</th>
            <th className="p-4 text-left">Actions</th>
          </tr>
        </thead>

        <tbody>

          {patients.length === 0 ? (

            <tr>
              <td
                colSpan={10}
                className="p-6 text-center text-gray-500"
              >
                No patients found.
              </td>
            </tr>

          ) : (

            patients.map((patient) => (

              <tr
                key={patient.id}
                className="border-t hover:bg-gray-50"
              >

                <td className="p-4 font-semibold">
                  {patient.patient_number ?? `PT${patient.id}`}
                </td>

                <td className="p-4">
                  {[
                    patient.first_name,
                    patient.middle_name,
                    patient.last_name,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                </td>

                <td className="p-4">
                  {formatDate(patient.date_of_birth)}
                </td>

                <td className="p-4">
                  {calculateAge(patient.date_of_birth)}
                </td>

                <td className="p-4">
                  {patient.gender}
                </td>

                <td className="p-4">
                  {patient.phone ?? "—"}
                </td>

                <td className="p-4">
                  {patient.national_id ?? "—"}
                </td>

                <td className="p-4">
                  {formatDate(patient.created_at)}
                </td>

                <td className="p-4">
                  {getYear(patient.created_at)}
                </td>

                <td className="p-4">
                  <Link
                    href={`/patients/${patient.id}`}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    View
                  </Link>
                </td>

              </tr>

            ))

          )}

        </tbody>

      </table>
    </div>
  );
}