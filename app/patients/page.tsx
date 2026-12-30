"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { getPatients } from "../lib/api";

import PatientTable from "./components/PatientTable";
import PatientSearch from "./components/PatientSearch";
import PatientStats from "./components/PatientStats";

import type { Patient } from "@/app/types/patient";

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadPatients() {
      try {
        const data = await getPatients();

        if (mounted) {
          setPatients(data);
        }
      } catch {
        if (mounted) {
          setPatients([]);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadPatients();

    return () => {
      mounted = false;
    };
  }, []);

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return patients;
    }

    return patients.filter((patient) =>
      [
        patient.patient_number,
        patient.first_name,
        patient.middle_name,
        patient.last_name,
        patient.phone,
        patient.national_id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [patients, search]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">
            Patient Management
          </h1>

          <p className="text-gray-500">
            Register, search and manage patients
          </p>
        </div>

        <Link
          href="/patients/register"
          className="bg-blue-700 text-white px-5 py-3 rounded-lg"
        >
          + Register Patient
        </Link>
      </div>

      <PatientStats total={patients.length} />

      <PatientSearch
        value={search}
        onChange={setSearch}
      />

      {loading ? (
        <div className="bg-white rounded-xl shadow p-10 text-center">
          Loading patients...
        </div>
      ) : (
        <PatientTable patients={filteredPatients} />
      )}
    </div>
  );
}
