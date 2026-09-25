"use client";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Gauge,
  Microscope,
  ShieldCheck,
  TestTube2,
  Wrench,
} from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  color: string;
  icon: React.ReactNode;
}

function MetricCard({
  title,
  value,
  subtitle,
  color,
  icon,
}: MetricCardProps) {
  return (
    <div className={`${color} rounded-3xl p-6 text-white shadow-lg`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90">{title}</p>
          <h2 className="mt-3 text-4xl font-bold">{value}</h2>
          <p className="mt-2 text-sm opacity-90">{subtitle}</p>
        </div>

        <div className="rounded-2xl bg-white/20 p-4">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function QCDashboard() {
  const analyzers = [
    {
      name: "Sysmex XN-1000",
      status: "Online",
      qc: "Passed",
    },
    {
      name: "Cobas C311",
      status: "Online",
      qc: "Passed",
    },
    {
      name: "Mindray BC-6800",
      status: "Calibration Required",
      qc: "Warning",
    },
    {
      name: "Abbott Architect",
      status: "Offline",
      qc: "Failed",
    },
  ];

  return (
    <div className="space-y-8">

      {/* HEADER */}

      <div className="rounded-3xl bg-gradient-to-r from-emerald-700 to-teal-600 p-8 text-white shadow-xl">

        <div className="flex items-center gap-4">

          <div className="rounded-2xl bg-white/20 p-4">

            <ShieldCheck size={40} />

          </div>

          <div>

            <h1 className="text-3xl font-bold">
              Laboratory Quality Control Dashboard
            </h1>

            <p className="mt-2 text-emerald-100">
              Internal QC • External QA • Analyzer Monitoring • ISO 15189 Compliance
            </p>

          </div>

        </div>

      </div>

      {/* KPI */}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <MetricCard
          title="QC Passed Today"
          value={128}
          subtitle="Completed Runs"
          color="bg-green-600"
          icon={<CheckCircle2 size={34} />}
        />

        <MetricCard
          title="QC Failures"
          value={4}
          subtitle="Needs Investigation"
          color="bg-red-600"
          icon={<AlertTriangle size={34} />}
        />

        <MetricCard
          title="Active Analyzers"
          value={12}
          subtitle="Connected Instruments"
          color="bg-blue-600"
          icon={<Microscope size={34} />}
        />

        <MetricCard
          title="Calibration Due"
          value={2}
          subtitle="Requires Calibration"
          color="bg-orange-600"
          icon={<Gauge size={34} />}
        />

      </div>

      {/* ANALYZERS */}

      <div className="rounded-3xl bg-white shadow-sm border border-slate-200">

        <div className="border-b p-6">

          <h2 className="text-xl font-bold">
            Analyzer Status
          </h2>

        </div>

        <div className="overflow-x-auto">

          <table className="min-w-full">

            <thead className="bg-slate-100">

              <tr>

                <th className="px-6 py-3 text-left">
                  Analyzer
                </th>

                <th className="px-6 py-3 text-left">
                  Connectivity
                </th>

                <th className="px-6 py-3 text-left">
                  QC Status
                </th>

              </tr>

            </thead>

            <tbody>

              {analyzers.map((item) => (

                <tr
                  key={item.name}
                  className="border-b hover:bg-slate-50"
                >

                  <td className="px-6 py-4 font-medium">
                    {item.name}
                  </td>

                  <td className="px-6 py-4">
                    {item.status}
                  </td>

                  <td className="px-6 py-4">

                    <StatusBadge status={item.qc} />

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

      {/* QUALITY MODULES */}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <QualityTile
          title="Daily QC"
          description="Review internal QC runs"
          icon={<ClipboardCheck size={28} />}
        />

        <QualityTile
          title="Westgard Rules"
          description="Automatic rule validation"
          icon={<Activity size={28} />}
        />

        <QualityTile
          title="Maintenance"
          description="Analyzer servicing schedule"
          icon={<Wrench size={28} />}
        />

        <QualityTile
          title="Calibration"
          description="Calibration certificates"
          icon={<TestTube2 size={28} />}
        />

      </div>

      {/* QC SUMMARY */}

      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8">

        <h2 className="text-2xl font-bold text-emerald-800">

          Daily Quality Summary

        </h2>

        <div className="mt-5 space-y-2 text-emerald-700">

          <p>• 128 Quality Control runs completed.</p>

          <p>• 96.9% analyzer compliance achieved.</p>

          <p>• Two analyzers require calibration.</p>

          <p>• Four QC failures awaiting supervisor review.</p>

          <p>• External Quality Assurance submissions are up to date.</p>

        </div>

      </div>

    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: string;
}) {

  const styles: Record<string, string> = {
    Passed: "bg-green-100 text-green-700",
    Warning: "bg-yellow-100 text-yellow-700",
    Failed: "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-sm font-semibold ${
        styles[status] ?? "bg-slate-100 text-slate-700"
      }`}
    >
      {status}
    </span>
  );
}

function QualityTile({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">

      <div className="mb-4 text-emerald-600">

        {icon}

      </div>

      <h3 className="text-lg font-semibold">
        {title}
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        {description}
      </p>

    </div>
  );
}