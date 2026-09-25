"use client";

import { useMemo, useState } from "react";

import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  FlaskConical,
  Download,
  RefreshCw,
  Play,
  PauseCircle,
  Wifi,
} from "lucide-react";

interface Analyzer {
  id: number;
  name: string;
  department: string;
  model: string;
  status: "Online" | "Offline" | "Running" | "Maintenance";
  samples: number;
  completed: number;
}

interface Sample {
  barcode: string;
  patient: string;
  test: string;
  analyzer: string;
  status: "Queued" | "Running" | "Completed";
}

const analyzers: Analyzer[] = [
  {
    id: 1,
    name: "Sysmex XN-1000",
    department: "Hematology",
    model: "XN-1000",
    status: "Running",
    samples: 24,
    completed: 312,
  },
  {
    id: 2,
    name: "Cobas C311",
    department: "Clinical Chemistry",
    model: "C311",
    status: "Online",
    samples: 17,
    completed: 284,
  },
  {
    id: 3,
    name: "Architect i2000",
    department: "Immunology",
    model: "i2000",
    status: "Maintenance",
    samples: 0,
    completed: 191,
  },
  {
    id: 4,
    name: "VITEK 2",
    department: "Microbiology",
    model: "Compact",
    status: "Running",
    samples: 9,
    completed: 74,
  },
];

const queue: Sample[] = [
  {
    barcode: "LAB-100001",
    patient: "John Mwangi",
    test: "CBC",
    analyzer: "Sysmex XN-1000",
    status: "Running",
  },
  {
    barcode: "LAB-100002",
    patient: "Mary Achieng",
    test: "LFT",
    analyzer: "Cobas C311",
    status: "Queued",
  },
  {
    barcode: "LAB-100003",
    patient: "Peter Otieno",
    test: "Troponin",
    analyzer: "Architect i2000",
    status: "Queued",
  },
  {
    barcode: "LAB-100004",
    patient: "Grace Wanjiku",
    test: "Culture",
    analyzer: "VITEK 2",
    status: "Completed",
  },
];

export default function AnalyzerInterface() {
  const [selected, setSelected] = useState(analyzers[0]);

  const currentQueue = useMemo(() => {
    return queue.filter(
      (q) => q.analyzer === selected.name
    );
  }, [selected]);

  return (
    <div className="space-y-8">

      {/* HEADER */}

      <div className="rounded-3xl bg-gradient-to-r from-slate-800 to-slate-700 p-8 text-white shadow-xl">

        <div className="flex items-center gap-4">

          <div className="rounded-2xl bg-white/10 p-4">

            <Cpu size={34} />

          </div>

          <div>

            <h1 className="text-3xl font-bold">
              Laboratory Analyzer Interface
            </h1>

            <p className="mt-2 text-slate-300">
              Instrument Connectivity • Sample Queue • Auto Result Import
            </p>

          </div>

        </div>

      </div>

      {/* ANALYZERS */}

      <div className="grid gap-6 lg:grid-cols-4">

        {analyzers.map((machine) => (

          <button
            key={machine.id}
            onClick={() => setSelected(machine)}
            className={`rounded-3xl border p-6 text-left transition

            ${
              selected.id === machine.id
                ? "border-blue-600 bg-blue-50 shadow-lg"
                : "border-slate-200 bg-white"
            }`}
          >

            <div className="mb-4 flex items-center justify-between">

              <Cpu size={28} />

              <StatusBadge status={machine.status} />

            </div>

            <h3 className="font-bold text-lg">

              {machine.name}

            </h3>

            <p className="mt-1 text-sm text-slate-500">

              {machine.department}

            </p>

            <div className="mt-5 space-y-2 text-sm">

              <div className="flex justify-between">

                <span>Pending</span>

                <strong>{machine.samples}</strong>

              </div>

              <div className="flex justify-between">

                <span>Completed</span>

                <strong>{machine.completed}</strong>

              </div>

            </div>

          </button>

        ))}

      </div>

      {/* MACHINE DETAILS */}

      <div className="grid gap-6 xl:grid-cols-3">

        {/* STATUS */}

        <div className="rounded-3xl border bg-white p-6 shadow-sm">

          <h2 className="mb-5 text-xl font-bold">

            Analyzer Status

          </h2>

          <div className="space-y-5">

            <StatusRow
              icon={<Wifi size={18} />}
              label="Connection"
              value="Connected"
            />

            <StatusRow
              icon={<Activity size={18} />}
              label="Current State"
              value={selected.status}
            />

            <StatusRow
              icon={<FlaskConical size={18} />}
              label="Samples"
              value={String(selected.samples)}
            />

            <StatusRow
              icon={<CheckCircle2 size={18} />}
              label="Completed"
              value={String(selected.completed)}
            />

          </div>

          <div className="mt-8 grid grid-cols-2 gap-3">

            <button className="rounded-xl bg-blue-600 py-3 text-white hover:bg-blue-700">

              <div className="flex items-center justify-center gap-2">

                <RefreshCw size={18} />

                Sync

              </div>

            </button>

            <button className="rounded-xl bg-emerald-600 py-3 text-white hover:bg-emerald-700">

              <div className="flex items-center justify-center gap-2">

                <Download size={18} />

                Import

              </div>

            </button>

          </div>

        </div>

        {/* SAMPLE QUEUE */}

        <div className="rounded-3xl border bg-white p-6 shadow-sm xl:col-span-2">

          <div className="mb-6 flex items-center justify-between">

            <h2 className="text-xl font-bold">

              Sample Processing Queue

            </h2>

            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">

              {selected.name}

            </span>

          </div>

          <table className="w-full">

            <thead>

              <tr>

                <th className="text-left">Barcode</th>

                <th className="text-left">Patient</th>

                <th className="text-left">Test</th>

                <th className="text-left">Status</th>

              </tr>

            </thead>

            <tbody>

              {currentQueue.map((sample) => (

                <tr key={sample.barcode}>

                  <td>{sample.barcode}</td>

                  <td>{sample.patient}</td>

                  <td>{sample.test}</td>

                  <td>

                    <QueueBadge status={sample.status} />

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

      {/* ACTIONS */}

      <div className="grid gap-6 md:grid-cols-4">

        <ActionCard
          icon={<Play size={26} />}
          title="Start Analyzer"
        />

        <ActionCard
          icon={<PauseCircle size={26} />}
          title="Pause Queue"
        />

        <ActionCard
          icon={<RefreshCw size={26} />}
          title="Reconnect"
        />

        <ActionCard
          icon={<Download size={26} />}
          title="Auto Import Results"
        />

      </div>

    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: Analyzer["status"];
}) {
  const colors = {
    Online: "bg-green-100 text-green-700",
    Running: "bg-blue-100 text-blue-700",
    Offline: "bg-red-100 text-red-700",
    Maintenance: "bg-yellow-100 text-yellow-700",
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[status]}`}>
      {status}
    </span>
  );
}

function QueueBadge({
  status,
}: {
  status: Sample["status"];
}) {
  const colors = {
    Queued: "bg-slate-100 text-slate-700",
    Running: "bg-blue-100 text-blue-700",
    Completed: "bg-green-100 text-green-700",
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[status]}`}>
      {status}
    </span>
  );
}

function StatusRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between border-b pb-3">

      <div className="flex items-center gap-2">

        {icon}

        <span>{label}</span>

      </div>

      <strong>{value}</strong>

    </div>
  );
}

function ActionCard({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <button className="rounded-3xl border bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg">

      <div className="mb-4 flex justify-center text-blue-600">

        {icon}

      </div>

      <h3 className="font-semibold">

        {title}

      </h3>

    </button>
  );
}