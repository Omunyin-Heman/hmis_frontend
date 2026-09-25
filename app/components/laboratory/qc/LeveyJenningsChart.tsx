"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Calendar,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Microscope,
} from "lucide-react";

/* ==========================================================
   TYPES
========================================================== */

interface QCPoint {
  id: number;
  day: string;
  value: number;
}

interface StatisticCardProps {
  title: string;
  value: string;
  color: string;
  icon?: React.ReactNode;
}

/* ==========================================================
   CONSTANTS
========================================================== */

const CHART_WIDTH = 1000;
const CHART_HEIGHT = 500;
const PADDING = 70;

/* ==========================================================
   COMPONENT
========================================================== */

export default function LeveyJenningsChart() {
  /* ========================================================
     STATE
  ======================================================== */

  const [analyzer, setAnalyzer] =
    useState("Sysmex XN-1000");

  const [analyte, setAnalyte] =
    useState("Hemoglobin");

  const [level, setLevel] =
    useState("Level 1");

  /* ========================================================
     QC PARAMETERS
  ======================================================== */

  const mean = 13.5;

  const sd = 0.5;

  /* ========================================================
     SAMPLE QC DATA
  ======================================================== */

  const qcData: QCPoint[] = [
    { id: 1, day: "01", value: 13.4 },
    { id: 2, day: "02", value: 13.7 },
    { id: 3, day: "03", value: 13.8 },
    { id: 4, day: "04", value: 13.1 },
    { id: 5, day: "05", value: 13.6 },
    { id: 6, day: "06", value: 13.9 },
    { id: 7, day: "07", value: 14.1 },
    { id: 8, day: "08", value: 13.5 },
    { id: 9, day: "09", value: 13.2 },
    { id: 10, day: "10", value: 12.9 },
    { id: 11, day: "11", value: 13.4 },
    { id: 12, day: "12", value: 13.6 },
    { id: 13, day: "13", value: 13.7 },
    { id: 14, day: "14", value: 13.8 },
    { id: 15, day: "15", value: 13.3 },
    { id: 16, day: "16", value: 13.5 },
    { id: 17, day: "17", value: 13.6 },
    { id: 18, day: "18", value: 13.4 },
    { id: 19, day: "19", value: 13.2 },
    { id: 20, day: "20", value: 13.1 },
  ];

  /* ========================================================
     CONTROL LIMITS
  ======================================================== */

  const limits = useMemo(() => {
    return {
      mean,

      plus1: mean + sd,
      minus1: mean - sd,

      plus2: mean + sd * 2,
      minus2: mean - sd * 2,

      plus3: mean + sd * 3,
      minus3: mean - sd * 3,
    };
  }, []);

  const minValue = limits.minus3 - 0.3;

  const maxValue = limits.plus3 + 0.3;

  /* ========================================================
     CHART HELPERS
  ======================================================== */

  function getX(index: number) {
    return (
      PADDING +
      (index * (CHART_WIDTH - PADDING * 2)) /
        (qcData.length - 1)
    );
  }

  function getY(value: number) {
    return (
      PADDING +
      ((maxValue - value) /
        (maxValue - minValue)) *
        (CHART_HEIGHT - PADDING * 2)
    );
  }

  /* ========================================================
     TREND LINE
  ======================================================== */

  const trendPath = qcData
    .map((point, index) => {
      const x = getX(index);
      const y = getY(point.value);

      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  /* ========================================================
     BASIC STATISTICS
  ======================================================== */

  const highest = Math.max(
    ...qcData.map((p) => p.value)
  );

  const lowest = Math.min(
    ...qcData.map((p) => p.value)
  );

  const average =
    qcData.reduce(
      (sum, item) => sum + item.value,
      0
    ) / qcData.length;

  const within2SD = qcData.filter(
    (point) =>
      Math.abs(point.value - mean) <=
      2 * sd
  ).length;

  const outside2SD =
    qcData.length - within2SD;

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <div className="space-y-8">

      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="rounded-3xl bg-gradient-to-r from-indigo-700 to-blue-700 p-8 text-white shadow-xl">

        <div className="flex items-center gap-5">

          <div className="rounded-2xl bg-white/20 p-4">

            <TrendingUp size={42} />

          </div>

          <div>

            <h1 className="text-3xl font-bold">

              Levey–Jennings Quality Control Chart

            </h1>

            <p className="mt-2 text-indigo-100">

              Internal laboratory quality control monitoring
              with Westgard rule support.

            </p>

          </div>

        </div>

      </div>

      {/* ================================================= */}
      {/* FILTERS */}
      {/* ================================================= */}

      <div className="rounded-3xl border bg-white p-6 shadow-sm">

        <div className="grid gap-6 md:grid-cols-4">

          {/* Analyzer */}

          <div>

            <label className="mb-2 block text-sm font-medium">

              Analyzer

            </label>

            <select
              value={analyzer}
              onChange={(e) =>
                setAnalyzer(e.target.value)
              }
              className="w-full rounded-xl border p-3"
            >

              <option>Sysmex XN-1000</option>
              <option>Abbott Architect</option>
              <option>Mindray BC-6800</option>
              <option>Cobas C311</option>

            </select>

          </div>

          {/* Analyte */}

          <div>

            <label className="mb-2 block text-sm font-medium">

              Analyte

            </label>

            <select
              value={analyte}
              onChange={(e) =>
                setAnalyte(e.target.value)
              }
              className="w-full rounded-xl border p-3"
            >

              <option>Hemoglobin</option>
              <option>WBC</option>
              <option>Platelets</option>
              <option>ALT</option>
              <option>Creatinine</option>

            </select>

          </div>

          {/* QC Level */}

          <div>

            <label className="mb-2 block text-sm font-medium">

              QC Level

            </label>

            <select
              value={level}
              onChange={(e) =>
                setLevel(e.target.value)
              }
              className="w-full rounded-xl border p-3"
            >

              <option>Level 1</option>
              <option>Level 2</option>
              <option>Level 3</option>

            </select>

          </div>

          {/* QC Period */}

          <div>

            <label className="mb-2 block text-sm font-medium">

              QC Period

            </label>

            <div className="flex items-center gap-3 rounded-xl border p-3">

              <Calendar size={18} />

              Last 20 QC Runs

            </div>

          </div>

        </div>

      </div>

      {/* ================================================= */}
      {/* CHART STARTS HERE */}
      {/* ================================================= */}

      <div className="rounded-3xl border bg-white p-6 shadow-sm">

        <div className="mb-6 flex items-center gap-3">

          <Activity size={24} />

          <h2 className="text-2xl font-bold">

            QC Performance Trend

          </h2>

        </div>

        <div className="overflow-x-auto">

          <svg
            width={CHART_WIDTH}
            height={CHART_HEIGHT}
            className="rounded-xl bg-white"
          >
                    {/* ========================================= */}
            {/* HORIZONTAL GRID + SD LINES */}
            {/* ========================================= */}

            {[
              {
                value: limits.plus3,
                label: "+3 SD",
                color: "#DC2626",
              },
              {
                value: limits.plus2,
                label: "+2 SD",
                color: "#F59E0B",
              },
              {
                value: limits.plus1,
                label: "+1 SD",
                color: "#10B981",
              },
              {
                value: limits.mean,
                label: "Mean",
                color: "#2563EB",
              },
              {
                value: limits.minus1,
                label: "-1 SD",
                color: "#10B981",
              },
              {
                value: limits.minus2,
                label: "-2 SD",
                color: "#F59E0B",
              },
              {
                value: limits.minus3,
                label: "-3 SD",
                color: "#DC2626",
              },
            ].map((line) => (
              <g key={line.label}>
                <line
                  x1={PADDING}
                  y1={getY(line.value)}
                  x2={CHART_WIDTH - PADDING}
                  y2={getY(line.value)}
                  stroke={line.color}
                  strokeWidth={
                    line.label === "Mean" ? 3 : 1.5
                  }
                  strokeDasharray={
                    line.label === "Mean"
                      ? "0"
                      : "6 4"
                  }
                />

                <text
                  x={20}
                  y={getY(line.value) + 5}
                  fontSize="12"
                  fontWeight="600"
                  fill={line.color}
                >
                  {line.label}
                </text>

                <text
                  x={CHART_WIDTH - 20}
                  y={getY(line.value) + 5}
                  textAnchor="end"
                  fontSize="12"
                  fill="#334155"
                >
                  {line.value.toFixed(2)}
                </text>
              </g>
            ))}

            {/* ========================================= */}
            {/* VERTICAL GRID */}
            {/* ========================================= */}

            {qcData.map((_, index) => (
              <line
                key={index}
                x1={getX(index)}
                y1={PADDING}
                x2={getX(index)}
                y2={CHART_HEIGHT - PADDING}
                stroke="#E2E8F0"
                strokeWidth="1"
              />
            ))}

            {/* ========================================= */}
            {/* Y AXIS */}
            {/* ========================================= */}

            <line
              x1={PADDING}
              y1={PADDING}
              x2={PADDING}
              y2={CHART_HEIGHT - PADDING}
              stroke="#475569"
              strokeWidth={2}
            />

            {/* ========================================= */}
            {/* X AXIS */}
            {/* ========================================= */}

            <line
              x1={PADDING}
              y1={CHART_HEIGHT - PADDING}
              x2={CHART_WIDTH - PADDING}
              y2={CHART_HEIGHT - PADDING}
              stroke="#475569"
              strokeWidth={2}
            />

            {/* ========================================= */}
            {/* Y AXIS TITLE */}
            {/* ========================================= */}

            <text
              x={18}
              y={CHART_HEIGHT / 2}
              textAnchor="middle"
              fontSize="14"
              fill="#334155"
              transform={`rotate(-90 18 ${CHART_HEIGHT / 2})`}
            >
              QC Value
            </text>

            {/* ========================================= */}
            {/* X AXIS TITLE */}
            {/* ========================================= */}

            <text
              x={CHART_WIDTH / 2}
              y={CHART_HEIGHT - 15}
              textAnchor="middle"
              fontSize="14"
              fill="#334155"
            >
              QC Run Number
            </text>

            {/* ========================================= */}
            {/* DAY LABELS */}
            {/* ========================================= */}

            {qcData.map((point, index) => (
              <text
                key={point.id}
                x={getX(index)}
                y={CHART_HEIGHT - PADDING + 22}
                textAnchor="middle"
                fontSize="11"
                fill="#475569"
              >
                {point.day}
              </text>
            ))}

            {/* ========================================= */}
            {/* CHART BORDER */}
            {/* ========================================= */}

            <rect
              x={PADDING}
              y={PADDING}
              width={CHART_WIDTH - PADDING * 2}
              height={CHART_HEIGHT - PADDING * 2}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth={1.5}
            />

            {/* ========================================= */}
            {/* QC TREND LINE STARTS BELOW */}
            {/* ========================================= */}
                        {/* ========================================= */}
            {/* QC TREND LINE */}
            {/* ========================================= */}

            <path
              d={trendPath}
              fill="none"
              stroke="#2563EB"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* ========================================= */}
            {/* QC DATA POINTS */}
            {/* ========================================= */}

            {qcData.map((point, index) => {
              const x = getX(index);
              const y = getY(point.value);

              const deviation =
                (point.value - mean) / sd;

              let pointColor = "#16A34A";

              if (Math.abs(deviation) >= 3) {
                pointColor = "#DC2626";
              } else if (Math.abs(deviation) >= 2) {
                pointColor = "#F59E0B";
              }

              return (
                <g key={point.id}>

                  {/* Data Point */}

                  <circle
                    cx={x}
                    cy={y}
                    r={6}
                    fill={pointColor}
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    <title>
                      Day {point.day}

                      {"\n"}

                      Value: {point.value.toFixed(2)}

                      {"\n"}

                      Deviation: {deviation.toFixed(2)} SD
                    </title>
                  </circle>

                  {/* Value Label */}

                  <text
                    x={x}
                    y={y - 12}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#1E293B"
                  >
                    {point.value.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* ========================================= */}
            {/* MEAN MARKERS */}
            {/* ========================================= */}

            {qcData.map((_, index) => (
              <circle
                key={`mean-${index}`}
                cx={getX(index)}
                cy={getY(limits.mean)}
                r={2}
                fill="#2563EB"
              />
            ))}

            {/* ========================================= */}
            {/* QC RUN NUMBER */}
            {/* ========================================= */}

            {qcData.map((point, index) => (
              <text
                key={`run-${point.id}`}
                x={getX(index)}
                y={PADDING - 12}
                textAnchor="middle"
                fontSize="10"
                fill="#64748B"
              >
                {index + 1}
              </text>
            ))}

          </svg>

        </div>

        {/* ========================================= */}
        {/* CHART SUMMARY */}
        {/* ========================================= */}

        <div className="mt-8 grid gap-4 md:grid-cols-4">

          <div className="rounded-xl bg-slate-50 p-4 border">

            <p className="text-sm text-slate-500">
              Highest QC
            </p>

            <h3 className="mt-2 text-2xl font-bold">
              {highest.toFixed(2)}
            </h3>

          </div>

          <div className="rounded-xl bg-slate-50 p-4 border">

            <p className="text-sm text-slate-500">
              Lowest QC
            </p>

            <h3 className="mt-2 text-2xl font-bold">
              {lowest.toFixed(2)}
            </h3>

          </div>

          <div className="rounded-xl bg-slate-50 p-4 border">

            <p className="text-sm text-slate-500">
              Average
            </p>

            <h3 className="mt-2 text-2xl font-bold">
              {average.toFixed(2)}
            </h3>

          </div>

          <div className="rounded-xl bg-slate-50 p-4 border">

            <p className="text-sm text-slate-500">
              Within ±2 SD
            </p>

            <h3 className="mt-2 text-2xl font-bold text-green-600">
              {within2SD}/{qcData.length}
            </h3>

          </div>

        </div>

      </div>

      {/* ========================================= */}
      {/* CONTROL LIMITS SECTION STARTS BELOW */}
      {/* ========================================= */}
            {/* ========================================= */}
      {/* CONTROL LIMITS */}
      {/* ========================================= */}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <StatisticCard
          title="Mean"
          value={limits.mean.toFixed(2)}
          color="bg-blue-600"
          icon={<Activity size={22} />}
        />

        <StatisticCard
          title="±1 SD"
          value={`${limits.minus1.toFixed(2)} - ${limits.plus1.toFixed(2)}`}
          color="bg-green-600"
          icon={<CheckCircle2 size={22} />}
        />

        <StatisticCard
          title="±2 SD"
          value={`${limits.minus2.toFixed(2)} - ${limits.plus2.toFixed(2)}`}
          color="bg-amber-500"
          icon={<AlertTriangle size={22} />}
        />

        <StatisticCard
          title="±3 SD"
          value={`${limits.minus3.toFixed(2)} - ${limits.plus3.toFixed(2)}`}
          color="bg-red-600"
          icon={<AlertTriangle size={22} />}
        />

      </div>

      {/* ========================================= */}
      {/* QC STATISTICS */}
      {/* ========================================= */}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <StatisticCard
          title="QC Runs"
          value={qcData.length.toString()}
          color="bg-indigo-600"
          icon={<Calendar size={22} />}
        />

        <StatisticCard
          title="Analyzer"
          value={analyzer}
          color="bg-purple-600"
          icon={<Microscope size={22} />}
        />

        <StatisticCard
          title="Analyte"
          value={analyte}
          color="bg-cyan-600"
          icon={<Activity size={22} />}
        />

        <StatisticCard
          title="QC Level"
          value={level}
          color="bg-emerald-600"
          icon={<CheckCircle2 size={22} />}
        />

      </div>

      {/* ========================================= */}
      {/* LEGEND */}
      {/* ========================================= */}

      <div className="rounded-3xl border bg-white p-6 shadow-sm">

        <h2 className="mb-6 text-2xl font-bold">

          Chart Legend

        </h2>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">

          <div className="flex items-center gap-3">

            <div className="h-4 w-4 rounded-full bg-green-600" />

            <span className="text-sm">

              Within ±2 SD

            </span>

          </div>

          <div className="flex items-center gap-3">

            <div className="h-4 w-4 rounded-full bg-yellow-500" />

            <span className="text-sm">

              Between ±2 SD and ±3 SD

            </span>

          </div>

          <div className="flex items-center gap-3">

            <div className="h-4 w-4 rounded-full bg-red-600" />

            <span className="text-sm">

              Outside ±3 SD

            </span>

          </div>

          <div className="flex items-center gap-3">

            <div className="h-1 w-10 bg-blue-600" />

            <span className="text-sm">

              Mean Line

            </span>

          </div>

        </div>

      </div>

      {/* ========================================= */}
      {/* QC PERFORMANCE SUMMARY */}
      {/* ========================================= */}

      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

        <h2 className="mb-6 text-2xl font-bold">

          QC Performance Summary

        </h2>

        <div className="grid gap-6 md:grid-cols-2">

          <div className="rounded-2xl border bg-slate-50 p-6">

            <h3 className="font-semibold text-slate-700">

              Statistical Summary

            </h3>

            <ul className="mt-4 space-y-3 text-sm">

              <li>
                <strong>Total QC Runs:</strong>{" "}
                {qcData.length}
              </li>

              <li>
                <strong>Mean:</strong>{" "}
                {average.toFixed(2)}
              </li>

              <li>
                <strong>Highest Value:</strong>{" "}
                {highest.toFixed(2)}
              </li>

              <li>
                <strong>Lowest Value:</strong>{" "}
                {lowest.toFixed(2)}
              </li>

              <li>
                <strong>Within ±2 SD:</strong>{" "}
                {within2SD}
              </li>

              <li>
                <strong>Outside ±2 SD:</strong>{" "}
                {outside2SD}
              </li>

            </ul>

          </div>

          <div className="rounded-2xl border bg-slate-50 p-6">

            <h3 className="font-semibold text-slate-700">

              Quality Assessment

            </h3>

            <div className="mt-4 space-y-3 text-sm text-slate-700">

              <p>
                ✔ Internal QC has been plotted
                against the laboratory control
                limits.
              </p>

              <p>
                ✔ Mean and standard deviation
                boundaries are clearly displayed.
              </p>

              <p>
                ✔ Data points are automatically
                classified according to their
                deviation from the target mean.
              </p>

              <p>
                ✔ Westgard rule evaluation will
                be performed in the next section.
              </p>

            </div>

          </div>

        </div>

      </div>

      {/* ========================================= */}
      {/* WESTGARD RULES SECTION STARTS BELOW */}
      {/* ========================================= */}

            {/* ========================================= */}
      {/* WESTGARD RULE EVALUATION */}
      {/* ========================================= */}

      {(() => {
        const violations: string[] = [];

        // -------------------------
        // 1-3s Rule
        // -------------------------
        qcData.forEach((point, index) => {
          if (Math.abs(point.value - mean) >= 3 * sd) {
            violations.push(
              `1-3s Rule: QC Run ${index + 1} exceeded ±3 SD.`
            );
          }
        });

        // -------------------------
        // 1-2s Rule
        // -------------------------
        qcData.forEach((point, index) => {
          const deviation = Math.abs(point.value - mean);

          if (
            deviation >= 2 * sd &&
            deviation < 3 * sd
          ) {
            violations.push(
              `1-2s Warning: QC Run ${index + 1} exceeded ±2 SD.`
            );
          }
        });

        // -------------------------
        // 2-2s Rule
        // -------------------------
        for (let i = 1; i < qcData.length; i++) {

          const previous =
            qcData[i - 1].value - mean;

          const current =
            qcData[i].value - mean;

          if (
            previous >= 2 * sd &&
            current >= 2 * sd
          ) {
            violations.push(
              `2-2s Rule: Runs ${i} and ${i + 1} are above +2 SD.`
            );
          }

          if (
            previous <= -2 * sd &&
            current <= -2 * sd
          ) {
            violations.push(
              `2-2s Rule: Runs ${i} and ${i + 1} are below -2 SD.`
            );
          }

        }

        // -------------------------
        // R-4s Rule
        // -------------------------

        for (let i = 1; i < qcData.length; i++) {

          const diff =
            Math.abs(
              qcData[i].value -
                qcData[i - 1].value
            );

          if (diff >= 4 * sd) {

            violations.push(
              `R-4s Rule: Runs ${i} and ${i + 1} differ by more than 4 SD.`
            );

          }

        }

        // -------------------------
        // 4-1s Rule
        // -------------------------

        for (let i = 0; i <= qcData.length - 4; i++) {

          const group = qcData.slice(i, i + 4);

          const above =
            group.filter(
              (p) => p.value > mean + sd
            ).length;

          const below =
            group.filter(
              (p) => p.value < mean - sd
            ).length;

          if (above === 4) {

            violations.push(
              `4-1s Rule: Runs ${i + 1}-${i + 4} remained above +1 SD.`
            );

          }

          if (below === 4) {

            violations.push(
              `4-1s Rule: Runs ${i + 1}-${i + 4} remained below -1 SD.`
            );

          }

        }

        // -------------------------
        // 10x Rule
        // -------------------------

        for (let i = 0; i <= qcData.length - 10; i++) {

          const group = qcData.slice(i, i + 10);

          const above =
            group.every(
              (p) => p.value > mean
            );

          const below =
            group.every(
              (p) => p.value < mean
            );

          if (above || below) {

            violations.push(
              `10x Rule: Runs ${i + 1}-${i + 10} occurred on the same side of the mean.`
            );

          }

        }

        return (

          <div className="rounded-3xl border bg-white p-8 shadow-sm">

            <div className="flex items-center gap-3 mb-6">

              <AlertTriangle
                className="text-orange-600"
                size={28}
              />

              <h2 className="text-2xl font-bold">

                Westgard Rule Evaluation

              </h2>

            </div>

            {violations.length === 0 ? (

              <div className="rounded-2xl bg-green-50 border border-green-200 p-6">

                <div className="flex items-center gap-3">

                  <CheckCircle2
                    className="text-green-600"
                    size={28}
                  />

                  <div>

                    <h3 className="font-bold text-green-700">

                      QC Accepted

                    </h3>

                    <p className="text-green-600 mt-1">

                      No Westgard Rule violations were detected.

                    </p>

                  </div>

                </div>

              </div>

            ) : (

              <div className="space-y-3">

                {violations.map((rule, index) => (

                  <div
                    key={index}
                    className="rounded-xl border border-red-200 bg-red-50 p-4"
                  >

                    <div className="flex items-start gap-3">

                      <AlertTriangle
                        size={20}
                        className="mt-1 text-red-600"
                      />

                      <span className="text-red-700">

                        {rule}

                      </span>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>

        );

      })()}

      {/* ========================================= */}
      {/* INTERPRETATION */}
      {/* ========================================= */}

      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8">

        <h2 className="text-2xl font-bold text-emerald-800">

          Interpretation

        </h2>

        <div className="mt-6 space-y-4 text-emerald-700">

          <p>
            • The Levey–Jennings chart evaluates
            analytical precision and stability over
            time.
          </p>

          <p>
            • Random errors are suggested by isolated
            outliers beyond the control limits.
          </p>

          <p>
            • Systematic errors are indicated by
            sustained shifts or trends around the
            laboratory mean.
          </p>

          <p>
            • Westgard multirules help determine
            whether patient results can be safely
            released.
          </p>

        </div>

      </div>

      {/* ========================================= */}
      {/* RECOMMENDED ACTION */}
      {/* ========================================= */}

      <div className="rounded-3xl border border-blue-200 bg-blue-50 p-8">

        <h2 className="text-2xl font-bold text-blue-800">

          Recommended Laboratory Action

        </h2>

        <div className="mt-6 space-y-4 text-blue-700">

          <p>
            ✔ Review QC results before releasing
            patient reports.
          </p>

          <p>
            ✔ Investigate any Westgard rule
            violations immediately.
          </p>

          <p>
            ✔ Repeat QC after instrument
            maintenance or reagent replacement.
          </p>

          <p>
            ✔ Document all corrective actions in
            the laboratory quality management
            system.
          </p>

        </div>

      </div>

      {/* ========================================= */}
      {/* FINAL COMPONENTS START BELOW */}
      {/* ========================================= */}

            {/* ========================================= */}
      {/* FOOTER */}
      {/* ========================================= */}

      <footer className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

          <div>

            <h3 className="text-lg font-semibold text-slate-800">

              Laboratory Quality Control

            </h3>

            <p className="text-sm text-slate-500">

              Levey–Jennings Chart with Westgard Multirule Evaluation

            </p>

          </div>

          <div className="text-sm text-slate-500">

            Analyzer: <strong>{analyzer}</strong> |
            Analyte: <strong>{analyte}</strong> |
            QC Level: <strong>{level}</strong>

          </div>

        </div>

      </footer>

    </div>

  );

}

/* ==========================================================
   STATISTIC CARD
========================================================== */

function StatisticCard({
  title,
  value,
  color,
  icon,
}: StatisticCardProps) {

  return (

    <div
      className={`${color} rounded-3xl p-6 text-white shadow-lg transition-transform duration-200 hover:scale-[1.02]`}
    >

      <div className="flex items-center justify-between">

        <p className="text-sm font-medium opacity-90">

          {title}

        </p>

        {icon}

      </div>

      <h2 className="mt-4 break-words text-2xl font-bold">

        {value}

      </h2>

    </div>

  );

}