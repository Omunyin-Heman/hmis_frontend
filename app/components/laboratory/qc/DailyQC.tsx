"use client";

import { useMemo, useState } from "react";

import {
  ShieldCheck,
  Save,
  TestTube2,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  Activity,
} from "lucide-react";

interface QCLevel {
  id: number;
  level: string;
  analyte: string;
  targetMean: number;
  targetSD: number;
  observedValue: string;
}

type QCStatus =
  | "Pending"
  | "Pass"
  | "Warning"
  | "Fail";

export default function DailyQC() {

  const [analyzer, setAnalyzer] =
    useState("Sysmex XN-1000");

  const [runDate, setRunDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [lotNumber, setLotNumber] =
    useState("LOT-2026-001");

  const [performedBy, setPerformedBy] =
    useState("Laboratory Technologist");

  const [controlLevels, setControlLevels] =
    useState<QCLevel[]>([
      {
        id: 1,
        level: "Level 1",
        analyte: "Hemoglobin",
        targetMean: 13.5,
        targetSD: 0.50,
        observedValue: "",
      },
      {
        id: 2,
        level: "Level 2",
        analyte: "Hemoglobin",
        targetMean: 8.20,
        targetSD: 0.40,
        observedValue: "",
      },
      {
        id: 3,
        level: "Level 3",
        analyte: "Hemoglobin",
        targetMean: 5.10,
        targetSD: 0.30,
        observedValue: "",
      },
    ]);

  function updateObservedValue(
    id: number,
    value: string
  ) {
    setControlLevels((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              observedValue: value,
            }
          : item
      )
    );
  }

  function calculateSDScore(
    item: QCLevel
  ): number | null {

    const observed = Number(
      item.observedValue
    );

    if (Number.isNaN(observed)) {
      return null;
    }

    return (
      (observed - item.targetMean) /
      item.targetSD
    );
  }

  function getQCStatus(
    item: QCLevel
  ): QCStatus {

    const score =
      calculateSDScore(item);

    if (score === null) {
      return "Pending";
    }

    const absolute =
      Math.abs(score);

    if (absolute <= 2) {
      return "Pass";
    }

    if (absolute <= 3) {
      return "Warning";
    }

    return "Fail";
  }

  function saveQC() {

    console.log(controlLevels);

    alert(
      "Daily Quality Control saved successfully."
    );

  }

  const statistics = useMemo(() => {

    let pass = 0;
    let warning = 0;
    let fail = 0;
    let pending = 0;

    controlLevels.forEach((item) => {

      const status =
        getQCStatus(item);

      switch (status) {

        case "Pass":
          pass++;
          break;

        case "Warning":
          warning++;
          break;

        case "Fail":
          fail++;
          break;

        default:
          pending++;
          break;

      }

    });

    return {
      pass,
      warning,
      fail,
      pending,
    };

  }, [controlLevels]);

  return (

    <div className="space-y-8">

      {/* ================================================= */}
      {/* PAGE HEADER */}
      {/* ================================================= */}

      <div className="rounded-3xl bg-gradient-to-r from-blue-700 to-cyan-600 p-8 text-white shadow-xl">

        <div className="flex items-center gap-4">

          <div className="rounded-2xl bg-white/20 p-4">

            <ShieldCheck size={38} />

          </div>

          <div>

            <h1 className="text-3xl font-bold">

              Daily Internal Quality Control

            </h1>

            <p className="mt-2 text-blue-100">

              Enter quality control results for analyzer validation before patient samples are processed.

            </p>

          </div>

        </div>

      </div>

      {/* ================================================= */}
      {/* RUN INFORMATION */}
      {/* ================================================= */}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="mb-6 flex items-center gap-2 text-xl font-bold">

          <Activity size={22} />

          QC Run Information

        </h2>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

          <div>

            <label className="mb-2 block text-sm font-medium">

              Analyzer

            </label>

            <select
              value={analyzer}
              onChange={(e) =>
                setAnalyzer(
                  e.target.value
                )
              }
              className="w-full rounded-xl border p-3"
            >
              <option>
                Sysmex XN-1000
              </option>

              <option>
                Cobas C311
              </option>

              <option>
                Abbott Architect
              </option>

              <option>
                Mindray BC-6800
              </option>

            </select>

          </div>

          <div>

            <label className="mb-2 block text-sm font-medium">

              QC Date

            </label>

            <input
              type="date"
              value={runDate}
              onChange={(e) =>
                setRunDate(
                  e.target.value
                )
              }
              className="w-full rounded-xl border p-3"
            />

          </div>

          <div>

            <label className="mb-2 block text-sm font-medium">

              Control Lot Number

            </label>

            <input
              value={lotNumber}
              onChange={(e) =>
                setLotNumber(
                  e.target.value
                )
              }
              className="w-full rounded-xl border p-3"
            />

          </div>

          <div>

            <label className="mb-2 block text-sm font-medium">

              Performed By

            </label>

            <input
              value={performedBy}
              onChange={(e) =>
                setPerformedBy(
                  e.target.value
                )
              }
              className="w-full rounded-xl border p-3"
            />

          </div>

        </div>

      </div>
            {/* ================================================= */}
      {/* QC ENTRY TABLE */}
      {/* ================================================= */}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b p-6">

          <h2 className="flex items-center gap-2 text-xl font-bold">

            <TestTube2 size={22} />

            Internal Quality Control Results

          </h2>

          <p className="mt-2 text-sm text-slate-500">

            Enter observed control values. Standard deviation scores and QC
            status are calculated automatically.

          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="min-w-full">

            <thead className="bg-slate-100">

              <tr>

                <th className="px-6 py-4 text-left">

                  Level

                </th>

                <th className="px-6 py-4 text-left">

                  Analyte

                </th>

                <th className="px-6 py-4 text-left">

                  Target Mean

                </th>

                <th className="px-6 py-4 text-left">

                  SD

                </th>

                <th className="px-6 py-4 text-left">

                  Observed Value

                </th>

                <th className="px-6 py-4 text-left">

                  SD Score

                </th>

                <th className="px-6 py-4 text-left">

                  QC Status

                </th>

              </tr>

            </thead>

            <tbody>

              {controlLevels.map((item) => {

                const score =
                  calculateSDScore(item);

                const status =
                  getQCStatus(item);

                return (

                  <tr
                    key={item.id}
                    className="border-b hover:bg-slate-50"
                  >

                    <td className="px-6 py-4 font-semibold">

                      {item.level}

                    </td>

                    <td className="px-6 py-4">

                      {item.analyte}

                    </td>

                    <td className="px-6 py-4">

                      {item.targetMean.toFixed(2)}

                    </td>

                    <td className="px-6 py-4">

                      ±{item.targetSD.toFixed(2)}

                    </td>

                    <td className="px-6 py-4">

                      <input
                        type="number"
                        step="0.01"
                        value={item.observedValue}
                        onChange={(e) =>
                          updateObservedValue(
                            item.id,
                            e.target.value
                          )
                        }
                        className="w-36 rounded-xl border p-2 focus:border-blue-500 focus:outline-none"
                        placeholder="Enter value"
                      />

                    </td>

                    <td className="px-6 py-4">

                      {score === null
                        ? "--"
                        : score.toFixed(2)}

                    </td>

                    <td className="px-6 py-4">

                      <QCStatusBadge
                        status={status}
                      />

                    </td>

                  </tr>

                );

              })}

            </tbody>

          </table>

        </div>

      </div>

      {/* ================================================= */}
      {/* QC SUMMARY */}
      {/* ================================================= */}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <SummaryCard
          title="Passed"
          value={statistics.pass}
          color="bg-green-600"
          icon={
            <CheckCircle2
              size={30}
            />
          }
        />

        <SummaryCard
          title="Warnings"
          value={statistics.warning}
          color="bg-yellow-500"
          icon={
            <AlertTriangle
              size={30}
            />
          }
        />

        <SummaryCard
          title="Failed"
          value={statistics.fail}
          color="bg-red-600"
          icon={
            <AlertTriangle
              size={30}
            />
          }
        />

        <SummaryCard
          title="Pending"
          value={statistics.pending}
          color="bg-slate-600"
          icon={
            <Calculator
              size={30}
            />
          }
        />

      </div>

      {/* ================================================= */}
      {/* QC INTERPRETATION */}
      {/* ================================================= */}

      <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6">

        <h2 className="text-xl font-bold text-blue-800">

          Internal QC Interpretation

        </h2>

        <div className="mt-5 space-y-3 text-blue-700">

          <p>

            • <strong>Pass</strong> → Result falls within ±2 SD of the target
            mean.

          </p>

          <p>

            • <strong>Warning</strong> → Result falls between ±2 SD and ±3 SD.
            Review before accepting.

          </p>

          <p>

            • <strong>Fail</strong> → Result exceeds ±3 SD. Patient samples
            should not be processed until the issue is investigated.

          </p>

        </div>

      </div>

      {/* ================================================= */}
      {/* ACTIONS */}
      {/* ================================================= */}

      <div className="flex flex-wrap gap-4">

        <button
          onClick={saveQC}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
        >

          <Save size={18} />

          Save Daily QC

        </button>

      </div>
            {/* ================================================= */}
      {/* QC DECISION */}
      {/* ================================================= */}

      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6">

        <h2 className="mb-4 text-xl font-bold text-emerald-800">

          Daily QC Decision

        </h2>

        {statistics.fail > 0 ? (

          <div className="rounded-2xl border border-red-300 bg-red-100 p-5">

            <div className="flex items-center gap-3">

              <AlertTriangle
                className="text-red-600"
                size={28}
              />

              <div>

                <h3 className="font-semibold text-red-700">

                  QC FAILED

                </h3>

                <p className="mt-1 text-red-600">

                  Patient samples MUST NOT be processed until
                  QC failures are investigated and corrective
                  action has been documented.

                </p>

              </div>

            </div>

          </div>

        ) : statistics.warning > 0 ? (

          <div className="rounded-2xl border border-yellow-300 bg-yellow-100 p-5">

            <div className="flex items-center gap-3">

              <AlertTriangle
                className="text-yellow-700"
                size={28}
              />

              <div>

                <h3 className="font-semibold text-yellow-800">

                  QC WARNING

                </h3>

                <p className="mt-1 text-yellow-700">

                  Review QC results carefully before releasing
                  patient testing.

                </p>

              </div>

            </div>

          </div>

        ) : (

          <div className="rounded-2xl border border-green-300 bg-green-100 p-5">

            <div className="flex items-center gap-3">

              <CheckCircle2
                className="text-green-700"
                size={28}
              />

              <div>

                <h3 className="font-semibold text-green-700">

                  QC PASSED

                </h3>

                <p className="mt-1 text-green-600">

                  Analyzer performance is within acceptable
                  limits. Patient testing may proceed.

                </p>

              </div>

            </div>

          </div>

        )}

      </div>

    </div>

  );

}

/* =======================================================
   STATUS BADGE
======================================================= */

interface QCStatusBadgeProps {
  status: QCStatus;
}

function QCStatusBadge({
  status,
}: QCStatusBadgeProps) {

  const styles: Record<QCStatus, string> = {
    Pending: "bg-slate-100 text-slate-700",
    Pass: "bg-green-100 text-green-700",
    Warning: "bg-yellow-100 text-yellow-700",
    Fail: "bg-red-100 text-red-700",
  };

  return (

    <span
      className={`rounded-full px-3 py-1 text-sm font-semibold ${styles[status]}`}
    >

      {status}

    </span>

  );

}

/* =======================================================
   SUMMARY CARD
======================================================= */

interface SummaryCardProps {
  title: string;
  value: number;
  color: string;
  icon: React.ReactNode;
}

function SummaryCard({
  title,
  value,
  color,
  icon,
}: SummaryCardProps) {

  return (

    <div className={`${color} rounded-3xl p-6 text-white shadow-lg`}>

      <div className="flex items-center justify-between">

        <div>

          <p className="text-sm opacity-90">

            {title}

          </p>

          <h2 className="mt-3 text-4xl font-bold">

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