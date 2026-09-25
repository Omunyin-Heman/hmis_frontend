"use client";

import { useMemo, useState } from "react";

import {
  Search,
  Filter,
  Clock3,
  User,
  FlaskConical,
  ArrowRight,
  CircleAlert,
} from "lucide-react";

interface LabOrder {
  id: number;
  patient: string;
  mrn: string;
  test: string;
  department: string;
  priority: "STAT" | "Urgent" | "Routine";
  status: "Ordered" | "Collected" | "Processing" | "Verified";
  orderedAt: string;
}

const SAMPLE_DATA: LabOrder[] = [
  {
    id: 1001,
    patient: "John Mwangi",
    mrn: "MRN-100245",
    test: "Full Hemogram",
    department: "OPD",
    priority: "Routine",
    status: "Ordered",
    orderedAt: "08:15",
  },
  {
    id: 1002,
    patient: "Mary Achieng",
    mrn: "MRN-100310",
    test: "Blood Culture",
    department: "ER",
    priority: "STAT",
    status: "Collected",
    orderedAt: "08:22",
  },
  {
    id: 1003,
    patient: "David Kiptoo",
    mrn: "MRN-100405",
    test: "Liver Function Test",
    department: "IPD",
    priority: "Routine",
    status: "Processing",
    orderedAt: "08:40",
  },
  {
    id: 1004,
    patient: "Jane Wambui",
    mrn: "MRN-100411",
    test: "HbA1c",
    department: "Diabetic Clinic",
    priority: "Routine",
    status: "Verified",
    orderedAt: "09:05",
  },
  {
    id: 1005,
    patient: "Peter Otieno",
    mrn: "MRN-100417",
    test: "Troponin I",
    department: "ICU",
    priority: "Urgent",
    status: "Processing",
    orderedAt: "09:18",
  },
];

export default function OrderQueue() {

  const [search, setSearch] = useState("");

  const [department, setDepartment] = useState("All");

  const [status, setStatus] = useState("All");

  const orders = useMemo(() => {

    return SAMPLE_DATA.filter((item) => {

      const matchesSearch =
        item.patient.toLowerCase().includes(search.toLowerCase()) ||
        item.mrn.toLowerCase().includes(search.toLowerCase()) ||
        item.test.toLowerCase().includes(search.toLowerCase());

      const matchesDepartment =
        department === "All" ||
        item.department === department;

      const matchesStatus =
        status === "All" ||
        item.status === status;

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesStatus
      );

    });

  }, [search, department, status]);

  return (

    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}

      <div className="border-b border-slate-200 p-6">

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div>

            <h2 className="text-2xl font-bold">
              Laboratory Order Queue
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Incoming laboratory requests
            </p>

          </div>

          <div className="flex flex-wrap gap-3">

            <div className="relative">

              <Search
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search..."
                className="rounded-xl border py-3 pl-10 pr-4"
              />

            </div>

            <select
              value={department}
              onChange={(e) =>
                setDepartment(e.target.value)
              }
              className="rounded-xl border px-4"
            >
              <option>All</option>
              <option>ER</option>
              <option>OPD</option>
              <option>IPD</option>
              <option>ICU</option>
              <option>Diabetic Clinic</option>
            </select>

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
              }
              className="rounded-xl border px-4"
            >
              <option>All</option>
              <option>Ordered</option>
              <option>Collected</option>
              <option>Processing</option>
              <option>Verified</option>
            </select>

          </div>

        </div>

      </div>

      {/* Table */}

      <div className="overflow-x-auto">

        <table className="min-w-full">

          <thead>

            <tr className="bg-slate-50">

              <th className="px-4 py-3 text-left">Patient</th>

              <th className="px-4 py-3 text-left">MRN</th>

              <th className="px-4 py-3 text-left">Test</th>

              <th className="px-4 py-3 text-left">Department</th>

              <th className="px-4 py-3 text-left">Priority</th>

              <th className="px-4 py-3 text-left">Status</th>

              <th className="px-4 py-3 text-left">Ordered</th>

              <th className="px-4 py-3 text-center">Action</th>

            </tr>

          </thead>

          <tbody>

            {orders.map((order) => (

              <tr
                key={order.id}
                className="border-b hover:bg-slate-50"
              >

                <td className="px-4 py-4 font-medium">
                  {order.patient}
                </td>

                <td className="px-4 py-4">
                  {order.mrn}
                </td>

                <td className="px-4 py-4">
                  {order.test}
                </td>

                <td className="px-4 py-4">
                  {order.department}
                </td>

                <td className="px-4 py-4">
                  <PriorityBadge
                    priority={order.priority}
                  />
                </td>

                <td className="px-4 py-4">
                  <StatusBadge
                    status={order.status}
                  />
                </td>

                <td className="px-4 py-4">
                  {order.orderedAt}
                </td>

                <td className="px-4 py-4 text-center">

                  <button
                    className="rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
                  >

                    Open

                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>

  );

}

function PriorityBadge({
  priority,
}: {
  priority: LabOrder["priority"];
}) {

  const colors = {
    STAT: "bg-red-100 text-red-700",
    Urgent: "bg-orange-100 text-orange-700",
    Routine: "bg-green-100 text-green-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[priority]}`}
    >
      {priority}
    </span>
  );
}

function StatusBadge({
  status,
}: {
  status: LabOrder["status"];
}) {

  const colors = {
    Ordered: "bg-slate-100 text-slate-700",
    Collected: "bg-blue-100 text-blue-700",
    Processing: "bg-yellow-100 text-yellow-700",
    Verified: "bg-green-100 text-green-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[status]}`}
    >
      {status}
    </span>
  );
}