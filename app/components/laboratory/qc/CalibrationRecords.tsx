"use client";

import { useMemo, useState } from "react";

import {
  Calendar,
  FileCheck2,
  Filter,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
} from "lucide-react";

/* ==========================================================
   TYPES
========================================================== */

type CalibrationStatus =
  | "Valid"
  | "Due"
  | "Expired";

interface CalibrationRecord {
  id: number;

  analyzer: string;

  serialNumber: string;

  department: string;

  calibrationDate: string;

  nextCalibrationDate: string;

  calibratorLot: string;

  reagentLot: string;

  certificateNumber: string;

  performedBy: string;

  verifiedBy: string;

  status: CalibrationStatus;
}

/* ==========================================================
   COMPONENT
========================================================== */

export default function CalibrationRecords() {

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<CalibrationStatus | "All">("All");

  const [records] =
    useState<CalibrationRecord[]>([
      {
        id: 1,
        analyzer: "Sysmex XN-1000",
        serialNumber: "XN1000-2026-001",
        department: "Hematology",
        calibrationDate: "2026-07-01",
        nextCalibrationDate: "2026-08-01",
        calibratorLot: "CAL-24001",
        reagentLot: "RGT-99231",
        certificateNumber: "CERT-2026-001",
        performedBy: "John Mwangi",
        verifiedBy: "Dr. Sarah Otieno",
        status: "Valid",
      },

      {
        id: 2,
        analyzer: "Cobas C311",
        serialNumber: "C311-2026-004",
        department: "Clinical Chemistry",
        calibrationDate: "2026-06-15",
        nextCalibrationDate: "2026-07-15",
        calibratorLot: "CAL-24010",
        reagentLot: "RGT-88731",
        certificateNumber: "CERT-2026-012",
        performedBy: "Jane Kemunto",
        verifiedBy: "Dr. Peter Ouma",
        status: "Due",
      },

      {
        id: 3,
        analyzer: "Abbott Architect i2000",
        serialNumber: "ABB-2026-019",
        department: "Immunology",
        calibrationDate: "2026-05-10",
        nextCalibrationDate: "2026-06-10",
        calibratorLot: "CAL-23110",
        reagentLot: "RGT-55210",
        certificateNumber: "CERT-2026-024",
        performedBy: "David Kiptoo",
        verifiedBy: "Dr. Mercy Njeri",
        status: "Expired",
      },

      {
        id: 4,
        analyzer: "Mindray BC-6800",
        serialNumber: "BC6800-009",
        department: "Hematology",
        calibrationDate: "2026-07-05",
        nextCalibrationDate: "2026-08-05",
        calibratorLot: "CAL-24018",
        reagentLot: "RGT-77310",
        certificateNumber: "CERT-2026-030",
        performedBy: "James Onyango",
        verifiedBy: "Dr. Sarah Otieno",
        status: "Valid",
      },
    ]);

  /* ==========================================================
     FILTERED RECORDS
  ========================================================== */

  const filteredRecords = useMemo(() => {

    return records.filter((record) => {

      const matchesSearch =

        record.analyzer
          .toLowerCase()
          .includes(search.toLowerCase()) ||

        record.department
          .toLowerCase()
          .includes(search.toLowerCase()) ||

        record.serialNumber
          .toLowerCase()
          .includes(search.toLowerCase()) ||

        record.calibratorLot
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =

        statusFilter === "All" ||

        record.status === statusFilter;

      return (

        matchesSearch &&
        matchesStatus

      );

    });

  }, [

    records,

    search,

    statusFilter,

  ]);

  /* ==========================================================
     DASHBOARD STATISTICS
  ========================================================== */

  const statistics = useMemo(() => {

    return {

      total: records.length,

      valid: records.filter(
        record => record.status === "Valid"
      ).length,

      due: records.filter(
        record => record.status === "Due"
      ).length,

      expired: records.filter(
        record => record.status === "Expired"
      ).length,

    };

  }, [records]);

  return (
    <div className="space-y-8">

      {/* ========================================================== */}
      {/* HEADER */}
      {/* ========================================================== */}

      <div className="rounded-3xl bg-gradient-to-r from-indigo-700 to-blue-700 p-8 text-white shadow-xl">

        <div className="flex items-center gap-5">

          <div className="rounded-2xl bg-white/20 p-4">

            <Settings2 size={40} />

          </div>

          <div>

            <h1 className="text-3xl font-bold">

              Calibration Records

            </h1>

            <p className="mt-2 text-blue-100">

              Enterprise analyzer calibration management,
              verification, scheduling and traceability.

            </p>

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* TOOLBAR */}
      {/* ========================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="grid gap-6 lg:grid-cols-4">

          {/* Search */}

          <div className="lg:col-span-2">

            <label className="mb-2 block text-sm font-medium">

              Search

            </label>

            <div className="flex items-center rounded-xl border px-3">

              <Search
                size={18}
                className="text-slate-400"
              />

              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Analyzer, serial number, department, lot..."
                className="w-full border-none bg-transparent p-3 outline-none"
              />

            </div>

          </div>

          {/* Status */}

          <div>

            <label className="mb-2 block text-sm font-medium">

              Status Filter

            </label>

            <div className="flex items-center rounded-xl border px-3">

              <Filter
                size={18}
                className="text-slate-400"
              />

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as CalibrationStatus | "All"
                  )
                }
                className="w-full border-none bg-transparent p-3 outline-none"
              >

                <option value="All">

                  All

                </option>

                <option value="Valid">

                  Valid

                </option>

                <option value="Due">

                  Due

                </option>

                <option value="Expired">

                  Expired

                </option>

              </select>

            </div>

          </div>

          {/* Action */}

          <div className="flex items-end">

            <button
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >

              <Plus size={18} />

              New Calibration

            </button>

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* KPI DASHBOARD */}
      {/* ========================================================== */}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <StatisticCard
          title="Total Records"
          value={statistics.total.toString()}
          color="bg-blue-600"
          icon={<Settings2 size={30} />}
        />

        <StatisticCard
          title="Valid"
          value={statistics.valid.toString()}
          color="bg-green-600"
          icon={<ShieldCheck size={30} />}
        />

        <StatisticCard
          title="Due"
          value={statistics.due.toString()}
          color="bg-yellow-500"
          icon={<Calendar size={30} />}
        />

        <StatisticCard
          title="Expired"
          value={statistics.expired.toString()}
          color="bg-red-600"
          icon={<FileCheck2 size={30} />}
        />

      </div>
            {/* ========================================================== */}
      {/* CALIBRATION RECORDS TABLE */}
      {/* ========================================================== */}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 p-6">

          <h2 className="text-xl font-bold">

            Analyzer Calibration Register

          </h2>

          <p className="mt-2 text-sm text-slate-500">

            Complete calibration history for all laboratory analyzers,
            including traceability, verification and certificate records.

          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="min-w-full">

            <thead className="bg-slate-100">

              <tr>

                <th className="px-5 py-4 text-left text-sm font-semibold">

                  Analyzer

                </th>

                <th className="px-5 py-4 text-left text-sm font-semibold">

                  Department

                </th>

                <th className="px-5 py-4 text-left text-sm font-semibold">

                  Calibration

                </th>

                <th className="px-5 py-4 text-left text-sm font-semibold">

                  Next Due

                </th>

                <th className="px-5 py-4 text-left text-sm font-semibold">

                  Lots

                </th>

                <th className="px-5 py-4 text-left text-sm font-semibold">

                  Personnel

                </th>

                <th className="px-5 py-4 text-center text-sm font-semibold">

                  Status

                </th>

                <th className="px-5 py-4 text-center text-sm font-semibold">

                  Actions

                </th>

              </tr>

            </thead>

            <tbody>

              {filteredRecords.map((record) => (

                <tr
                  key={record.id}
                  className="border-b hover:bg-slate-50 transition"
                >

                  {/* Analyzer */}

                  <td className="px-5 py-5">

                    <div>

                      <p className="font-semibold">

                        {record.analyzer}

                      </p>

                      <p className="text-sm text-slate-500">

                        SN: {record.serialNumber}

                      </p>

                    </div>

                  </td>

                  {/* Department */}

                  <td className="px-5 py-5">

                    {record.department}

                  </td>

                  {/* Calibration */}

                  <td className="px-5 py-5">

                    <div>

                      <p className="font-medium">

                        {record.calibrationDate}

                      </p>

                      <p className="text-sm text-slate-500">

                        Certificate

                      </p>

                      <p className="text-xs text-blue-600">

                        {record.certificateNumber}

                      </p>

                    </div>

                  </td>

                  {/* Due Date */}

                  <td className="px-5 py-5">

                    {record.nextCalibrationDate}

                  </td>

                  {/* Lots */}

                  <td className="px-5 py-5">

                    <div>

                      <p className="text-sm">

                        Calibrator

                      </p>

                      <p className="font-medium">

                        {record.calibratorLot}

                      </p>

                      <p className="mt-2 text-sm">

                        Reagent

                      </p>

                      <p className="font-medium">

                        {record.reagentLot}

                      </p>

                    </div>

                  </td>

                  {/* Personnel */}

                  <td className="px-5 py-5">

                    <div>

                      <p className="font-medium">

                        {record.performedBy}

                      </p>

                      <p className="text-xs text-slate-500">

                        Performed

                      </p>

                      <div className="mt-3">

                        <p className="font-medium">

                          {record.verifiedBy}

                        </p>

                        <p className="text-xs text-slate-500">

                          Verified

                        </p>

                      </div>

                    </div>

                  </td>

                  {/* Status */}

                  <td className="px-5 py-5 text-center">

                    <StatusBadge
                      status={record.status}
                    />

                  </td>

                  {/* Actions */}

                  <td className="px-5 py-5">

                    <div className="flex flex-col gap-2">

                      <button
                        className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
                      >

                        View

                      </button>

                      <button
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100"
                      >

                        Certificate

                      </button>

                      <button
                        className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 hover:bg-emerald-100"
                      >

                        Recalibrate

                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>
            {/* ========================================================== */}
      {/* CERTIFICATE & VERIFICATION */}
      {/* ========================================================== */}

      <div className="grid gap-6 xl:grid-cols-2">

        {/* ------------------------------------------------------ */}
        {/* Calibration Certificate */}
        {/* ------------------------------------------------------ */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="mb-5 text-xl font-bold">

            Calibration Certificate

          </h2>

          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-10 text-center">

            <FileCheck2
              size={60}
              className="mx-auto text-blue-600"
            />

            <h3 className="mt-5 text-lg font-semibold">

              Certificate Repository

            </h3>

            <p className="mt-2 text-slate-500">

              Manufacturer certificates, traceability documentation,
              calibration reports and signed verification forms are
              stored here.

            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">

              <button
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                View Certificate
              </button>

              <button
                className="rounded-xl border border-slate-300 px-5 py-3 font-semibold hover:bg-slate-100"
              >
                Download PDF
              </button>

            </div>

          </div>

        </div>

        {/* ------------------------------------------------------ */}
        {/* Verification */}
        {/* ------------------------------------------------------ */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="mb-6 text-xl font-bold">

            Calibration Verification

          </h2>

          <div className="space-y-5">

            <div>

              <label className="mb-2 block font-medium">

                Verified By

              </label>

              <input
                className="w-full rounded-xl border p-3"
                placeholder="Senior Laboratory Scientist"
              />

            </div>

            <div>

              <label className="mb-2 block font-medium">

                Verification Date

              </label>

              <input
                type="date"
                className="w-full rounded-xl border p-3"
              />

            </div>

            <div>

              <label className="mb-2 block font-medium">

                Electronic Signature

              </label>

              <input
                className="w-full rounded-xl border p-3"
                placeholder="Digital Signature ID"
              />

            </div>

            <div>

              <label className="mb-2 block font-medium">

                Verification Comments

              </label>

              <textarea
                rows={5}
                className="w-full rounded-xl border p-3"
                placeholder="Enter verification comments..."
              />

            </div>

            <div className="flex flex-wrap gap-3">

              <button
                className="rounded-xl bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700"
              >
                Approve Calibration
              </button>

              <button
                className="rounded-xl bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
              >
                Reject
              </button>

            </div>

          </div>

        </div>

      </div>

      {/* ========================================================== */}
      {/* CALIBRATION ALERTS */}
      {/* ========================================================== */}

      <div className="rounded-3xl border border-yellow-200 bg-yellow-50 p-6">

        <div className="mb-5 flex items-center gap-3">

          <Calendar
            size={28}
            className="text-yellow-700"
          />

          <h2 className="text-xl font-bold text-yellow-800">

            Upcoming Calibration Schedule

          </h2>

        </div>

        <div className="space-y-4">

          {records
            .filter(
              (record) => record.status !== "Valid"
            )
            .map((record) => (

              <div
                key={record.id}
                className="flex flex-col gap-4 rounded-2xl border border-yellow-300 bg-white p-5 lg:flex-row lg:items-center lg:justify-between"
              >

                <div>

                  <h3 className="font-semibold">

                    {record.analyzer}

                  </h3>

                  <p className="mt-1 text-sm text-slate-600">

                    Department: {record.department}

                  </p>

                  <p className="text-sm text-slate-600">

                    Next Calibration: {record.nextCalibrationDate}

                  </p>

                </div>

                <div className="flex items-center gap-3">

                  <StatusBadge
                    status={record.status}
                  />

                  <button
                    className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Schedule
                  </button>

                </div>

              </div>

            ))}

        </div>

      </div>
            {/* ========================================================== */}
      {/* CALIBRATION AUDIT TRAIL */}
      {/* ========================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 p-6">

          <h2 className="text-xl font-bold">

            Calibration Audit Trail

          </h2>

          <p className="mt-2 text-sm text-slate-500">

            Every calibration event, verification, modification and approval
            is permanently recorded for regulatory compliance and laboratory
            accreditation.

          </p>

        </div>

        <div className="divide-y">

          {records.map((record) => (

            <div
              key={record.id}
              className="flex flex-col gap-4 p-6 lg:flex-row lg:justify-between"
            >

              <div className="flex gap-4">

                <div className="rounded-full bg-blue-100 p-3">

                  <ShieldCheck
                    size={22}
                    className="text-blue-700"
                  />

                </div>

                <div>

                  <h3 className="font-semibold">

                    {record.analyzer}

                  </h3>

                  <p className="mt-1 text-sm text-slate-600">

                    Calibration performed by
                    <strong> {record.performedBy}</strong>

                  </p>

                  <p className="text-sm text-slate-600">

                    Verified by
                    <strong> {record.verifiedBy}</strong>

                  </p>

                  <p className="mt-2 text-xs text-slate-500">

                    Certificate:
                    {" "}
                    {record.certificateNumber}

                  </p>

                </div>

              </div>

              <div className="flex flex-col items-start gap-3 lg:items-end">

                <StatusBadge
                  status={record.status}
                />

                <div className="text-sm text-slate-600">

                  Calibration Date

                </div>

                <div className="font-medium">

                  {record.calibrationDate}

                </div>

              </div>

            </div>

          ))}

        </div>

      </div>

      {/* ========================================================== */}
      {/* EXPORT & REPORTING */}
      {/* ========================================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="mb-6 text-xl font-bold">

          Export & Reporting

        </h2>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

          <button
            className="rounded-xl bg-blue-600 px-5 py-4 font-semibold text-white transition hover:bg-blue-700"
          >

            Export Excel

          </button>

          <button
            className="rounded-xl bg-red-600 px-5 py-4 font-semibold text-white transition hover:bg-red-700"
          >

            Export PDF

          </button>

          <button
            className="rounded-xl bg-green-600 px-5 py-4 font-semibold text-white transition hover:bg-green-700"
          >

            Print Certificates

          </button>

          <button
            className="rounded-xl bg-slate-700 px-5 py-4 font-semibold text-white transition hover:bg-slate-800"
          >

            Generate Audit Report

          </button>

        </div>

      </div>

      {/* ========================================================== */}
      {/* QUICK ACTIONS */}
      {/* ========================================================== */}

      <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6">

        <h2 className="mb-6 text-xl font-bold text-blue-800">

          Laboratory Actions

        </h2>

        <div className="flex flex-wrap gap-4">

          <button
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >

            Schedule Calibration

          </button>

          <button
            className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
          >

            Register New Analyzer

          </button>

          <button
            className="rounded-xl bg-amber-500 px-6 py-3 font-semibold text-white hover:bg-amber-600"
          >

            Record Maintenance

          </button>

          <button
            className="rounded-xl bg-slate-700 px-6 py-3 font-semibold text-white hover:bg-slate-800"
          >

            View Calibration Schedule

          </button>

        </div>

      </div>
          </div>

  );

}

/* ==========================================================
   STATUS BADGE
========================================================== */

interface StatusBadgeProps {
  status: CalibrationStatus;
}

function StatusBadge({
  status,
}: StatusBadgeProps) {

  const styles: Record<CalibrationStatus, string> = {

    Valid:
      "bg-green-100 text-green-700 border-green-200",

    Due:
      "bg-yellow-100 text-yellow-700 border-yellow-200",

    Expired:
      "bg-red-100 text-red-700 border-red-200",

  };

  return (

    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${styles[status]}`}
    >

      {status}

    </span>

  );

}

/* ==========================================================
   KPI CARD
========================================================== */

interface StatisticCardProps {

  title: string;

  value: string;

  color: string;

  icon: React.ReactNode;

}

function StatisticCard({

  title,

  value,

  color,

  icon,

}: StatisticCardProps) {

  return (

    <div
      className={`${color} rounded-3xl p-6 text-white shadow-lg transition-transform duration-200 hover:-translate-y-1`}
    >

      <div className="flex items-center justify-between">

        <div>

          <p className="text-sm font-medium opacity-90">

            {title}

          </p>

          <h2 className="mt-3 text-3xl font-bold">

            {value}

          </h2>

        </div>

        <div className="rounded-2xl bg-white/20 p-4">

          {icon}

        </div>

      </div>

    </div>

  );

}