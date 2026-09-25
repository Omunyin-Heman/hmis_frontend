"use client";

import { useMemo, useState } from "react";

import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Activity,
  ClipboardCheck,
} from "lucide-react";

interface QCResult {
  id: number;
  run: string;
  value: number;
}

interface RuleResult {
  name: string;
  description: string;
  violated: boolean;
  severity: "Warning" | "Reject";
}

export default function WestgardRules() {

  const mean = 13.5;
  const sd = 0.5;

  const [results] = useState<QCResult[]>([
    { id: 1, run: "Run 1", value: 13.4 },
    { id: 2, run: "Run 2", value: 13.7 },
    { id: 3, run: "Run 3", value: 14.1 },
    { id: 4, run: "Run 4", value: 13.2 },
    { id: 5, run: "Run 5", value: 13.8 },
    { id: 6, run: "Run 6", value: 12.9 },
    { id: 7, run: "Run 7", value: 13.5 },
    { id: 8, run: "Run 8", value: 13.6 },
    { id: 9, run: "Run 9", value: 14.0 },
    { id: 10, run: "Run 10", value: 13.3 },
  ]);

  function zScore(value: number) {
    return (value - mean) / sd;
  }

  const evaluation = useMemo(() => {

    const z = results.map(r => zScore(r.value));

    const rules: RuleResult[] = [];

    /* ====================================== */
    /* 1-2s Rule                              */
    /* ====================================== */

    rules.push({

      name: "1₂s",

      description:
        "One control exceeds ±2 SD (warning rule).",

      violated: z.some(v => Math.abs(v) > 2),

      severity: "Warning",

    });

    /* ====================================== */
    /* 1-3s Rule                              */
    /* ====================================== */

    rules.push({

      name: "1₃s",

      description:
        "One control exceeds ±3 SD.",

      violated: z.some(v => Math.abs(v) > 3),

      severity: "Reject",

    });

    /* ====================================== */
    /* 2-2s Rule                              */
    /* ====================================== */

    let two2s = false;

    for (let i = 1; i < z.length; i++) {

      if (

        z[i] > 2 &&
        z[i - 1] > 2

      ) {

        two2s = true;

      }

      if (

        z[i] < -2 &&
        z[i - 1] < -2

      ) {

        two2s = true;

      }

    }

    rules.push({

      name: "2₂s",

      description:
        "Two consecutive controls exceed ±2 SD on the same side.",

      violated: two2s,

      severity: "Reject",

    });

    /* ====================================== */
    /* R-4s Rule                              */
    /* ====================================== */

    let r4s = false;

    for (let i = 1; i < z.length; i++) {

      if (

        Math.abs(z[i] - z[i - 1]) > 4

      ) {

        r4s = true;

      }

    }

    rules.push({

      name: "R₄s",

      description:
        "Difference between two controls exceeds 4 SD.",

      violated: r4s,

      severity: "Reject",

    });
        /* ====================================== */
    /* 4-1s Rule                              */
    /* ====================================== */

    let four1s = false;

    for (let i = 3; i < z.length; i++) {

      const window = z.slice(i - 3, i + 1);

      const positive =
        window.every(value => value > 1);

      const negative =
        window.every(value => value < -1);

      if (positive || negative) {

        four1s = true;

      }

    }

    rules.push({

      name: "4₁s",

      description:
        "Four consecutive controls exceed ±1 SD on the same side of the mean.",

      violated: four1s,

      severity: "Reject",

    });

    /* ====================================== */
    /* 10x Rule                               */
    /* ====================================== */

    let tenX = false;

    if (z.length >= 10) {

      const positive =
        z.every(value => value > 0);

      const negative =
        z.every(value => value < 0);

      tenX = positive || negative;

    }

    rules.push({

      name: "10x",

      description:
        "Ten consecutive controls fall on the same side of the mean.",

      violated: tenX,

      severity: "Reject",

    });

    /* ====================================== */
    /* 7T Rule                                */
    /* ====================================== */

    let trend = false;

    if (z.length >= 7) {

      let increasing = true;
      let decreasing = true;

      for (let i = 1; i < 7; i++) {

        if (z[i] <= z[i - 1]) {

          increasing = false;

        }

        if (z[i] >= z[i - 1]) {

          decreasing = false;

        }

      }

      trend =
        increasing ||
        decreasing;

    }

    rules.push({

      name: "7T",

      description:
        "Seven consecutive controls continually increase or decrease.",

      violated: trend,

      severity: "Reject",

    });

    return rules;

  }, [results]);

  const rejected = evaluation.some(

    rule =>
      rule.violated &&
      rule.severity === "Reject"

  );

  const warnings = evaluation.filter(

    rule =>
      rule.violated &&
      rule.severity === "Warning"

  ).length;

  const rejectedRules = evaluation.filter(

    rule =>
      rule.violated &&
      rule.severity === "Reject"

  ).length;

  const overallDecision = rejected
    ? "Reject Run"
    : warnings > 0
    ? "Review Required"
    : "Accept Run";

  const recommendation = rejected
    ? "Analyzer performance is unacceptable. Investigate the cause, repeat QC, and do NOT release patient results."
    : warnings > 0
    ? "QC warning detected. Review analyzer performance before continuing."
    : "QC passed. Analyzer performance is acceptable.";

  return (

    <div className="space-y-8">

      {/* ====================================== */}
      {/* HEADER                                 */}
      {/* ====================================== */}

      <div className="rounded-3xl bg-gradient-to-r from-red-700 to-orange-600 p-8 text-white shadow-xl">

        <div className="flex items-center gap-4">

          <div className="rounded-2xl bg-white/20 p-4">

            <ShieldCheck size={38} />

          </div>

          <div>

            <h1 className="text-3xl font-bold">

              Westgard Multirule Evaluation

            </h1>

            <p className="mt-2 text-red-100">

              Automated quality control validation using internationally accepted Westgard multirules.

            </p>

          </div>

        </div>

      </div>

      {/* ====================================== */}
      {/* OVERALL DECISION                       */}
      {/* ====================================== */}

      <div
        className={`rounded-3xl p-8 shadow-lg ${
          rejected
            ? "bg-red-50 border border-red-300"
            : warnings > 0
            ? "bg-yellow-50 border border-yellow-300"
            : "bg-green-50 border border-green-300"
        }`}
      >

        <div className="flex items-center gap-4">

          {rejected ? (

            <AlertTriangle
              size={40}
              className="text-red-600"
            />

          ) : (

            <CheckCircle2
              size={40}
              className={
                warnings > 0
                  ? "text-yellow-600"
                  : "text-green-600"
              }
            />

          )}

          <div>

            <h2 className="text-2xl font-bold">

              {overallDecision}

            </h2>

            <p className="mt-2 text-slate-700">

              {recommendation}

            </p>

          </div>

        </div>

      </div>
            {/* ====================================== */}
      {/* RULE EVALUATION TABLE                  */}
      {/* ====================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">

        <div className="border-b p-6">

          <h2 className="flex items-center gap-2 text-xl font-bold">

            <ClipboardCheck size={22} />

            Westgard Rule Evaluation

          </h2>

          <p className="mt-2 text-slate-500">

            Each QC run is evaluated against the standard Westgard multirule
            system before patient samples are released.

          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="min-w-full">

            <thead className="bg-slate-100">

              <tr>

                <th className="px-6 py-4 text-left">

                  Rule

                </th>

                <th className="px-6 py-4 text-left">

                  Description

                </th>

                <th className="px-6 py-4 text-center">

                  Severity

                </th>

                <th className="px-6 py-4 text-center">

                  Result

                </th>

              </tr>

            </thead>

            <tbody>

              {evaluation.map((rule) => (

                <tr
                  key={rule.name}
                  className="border-b hover:bg-slate-50"
                >

                  <td className="px-6 py-4 font-bold">

                    {rule.name}

                  </td>

                  <td className="px-6 py-4">

                    {rule.description}

                  </td>

                  <td className="px-6 py-4 text-center">

                    <SeverityBadge
                      severity={rule.severity}
                    />

                  </td>

                  <td className="px-6 py-4 text-center">

                    {rule.violated ? (

                      <span className="inline-flex items-center rounded-full bg-red-100 px-4 py-1 font-semibold text-red-700">

                        Violated

                      </span>

                    ) : (

                      <span className="inline-flex items-center rounded-full bg-green-100 px-4 py-1 font-semibold text-green-700">

                        Passed

                      </span>

                    )}

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

      {/* ====================================== */}
      {/* QC SUMMARY                             */}
      {/* ====================================== */}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <SummaryCard
          title="QC Runs"
          value={results.length.toString()}
          color="bg-blue-600"
          icon={<Activity size={30} />}
        />

        <SummaryCard
          title="Warnings"
          value={warnings.toString()}
          color="bg-yellow-500"
          icon={<AlertTriangle size={30} />}
        />

        <SummaryCard
          title="Rejected Rules"
          value={rejectedRules.toString()}
          color="bg-red-600"
          icon={<ShieldCheck size={30} />}
        />

        <SummaryCard
          title="Decision"
          value={
            rejected
              ? "REJECT"
              : warnings > 0
              ? "REVIEW"
              : "PASS"
          }
          color={
            rejected
              ? "bg-red-700"
              : warnings > 0
              ? "bg-yellow-600"
              : "bg-green-700"
          }
          icon={<CheckCircle2 size={30} />}
        />

      </div>

      {/* ====================================== */}
      {/* SUPERVISOR REVIEW                      */}
      {/* ====================================== */}

      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

        <h2 className="mb-6 text-xl font-bold">

          Supervisor Review

        </h2>

        <div className="grid gap-6 md:grid-cols-2">

          <div>

            <label className="mb-2 block font-medium">

              Reviewed By

            </label>

            <input
              className="w-full rounded-xl border p-3"
              placeholder="Senior Technologist / Pathologist"
            />

          </div>

          <div>

            <label className="mb-2 block font-medium">

              Electronic Signature

            </label>

            <input
              type="password"
              className="w-full rounded-xl border p-3"
              placeholder="Enter Password"
            />

          </div>

        </div>

        <div className="mt-6">

          <label className="mb-2 block font-medium">

            Supervisor Comments

          </label>

          <textarea
            rows={5}
            className="w-full rounded-xl border p-4"
            placeholder="Document corrective actions, analyzer maintenance, recalibration, or approval notes..."
          />

        </div>

      </div>
            {/* ====================================== */}
      {/* CORRECTIVE ACTIONS                     */}
      {/* ====================================== */}

      <div className="rounded-3xl border border-blue-200 bg-blue-50 p-8">

        <h2 className="text-2xl font-bold text-blue-800">

          Recommended Corrective Actions

        </h2>

        <div className="mt-6 space-y-3 text-blue-700">

          <p>
            • Repeat quality control using fresh control material.
          </p>

          <p>
            • Verify analyzer calibration status.
          </p>

          <p>
            • Inspect reagent lot numbers and expiry dates.
          </p>

          <p>
            • Review instrument maintenance records.
          </p>

          <p>
            • Contact biomedical engineer if QC continues to fail.
          </p>

          <p>
            • Do not release patient results until QC is acceptable.
          </p>

        </div>

      </div>

      {/* ====================================== */}
      {/* ACTION BUTTONS                         */}
      {/* ====================================== */}

      <div className="flex flex-wrap gap-4">

        <button
          className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
        >
          Approve QC Run
        </button>

        <button
          className="rounded-xl bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-700"
        >
          Reject QC Run
        </button>

        <button
          className="rounded-xl bg-slate-700 px-6 py-3 font-semibold text-white transition hover:bg-slate-800"
        >
          Export QC Report
        </button>

      </div>

    </div>

  );

}

/* =======================================================
   SEVERITY BADGE
======================================================= */

interface SeverityBadgeProps {
  severity: "Warning" | "Reject";
}

function SeverityBadge({
  severity,
}: SeverityBadgeProps) {

  const styles = {
    Warning:
      "bg-yellow-100 text-yellow-800",
    Reject:
      "bg-red-100 text-red-800",
  };

  return (

    <span
      className={`inline-flex rounded-full px-4 py-1 text-sm font-semibold ${styles[severity]}`}
    >

      {severity}

    </span>

  );

}

/* =======================================================
   SUMMARY CARD
======================================================= */

interface SummaryCardProps {

  title: string;

  value: string;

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

          <h2 className="mt-3 text-3xl font-bold break-words">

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