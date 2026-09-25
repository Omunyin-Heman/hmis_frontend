"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { getPatients } from "../lib/api";

import PatientTable from "./components/PatientTable";
import PatientSearch from "./components/PatientSearch";
import PatientStats from "./components/PatientStats";

import type { Patient } from "@/app/types/patient";

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  console.log("PatientsPage rendered");

  useEffect(() => {
    console.log("Patients page mounted");
    loadPatients();
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();

    setFilteredPatients(
      patients.filter((patient) =>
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
          .includes(q)
      )
    );
  }, [search, patients]);

async function loadPatients() {
  console.log("========== PATIENT LOADER ==========");
  console.log("Access:", localStorage.getItem("access"));
  console.log("Refresh:", localStorage.getItem("refresh"));

  try {
    const data = await getPatients();

    console.log("Patients received:", data);
    console.log("Is array:", Array.isArray(data));
    console.log("Length:", data.length);

    setPatients(data);
    setFilteredPatients(data);
  } catch (err) {
    console.error("PATIENT ERROR:", err);
  } finally {
    setLoading(false);
  }
}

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