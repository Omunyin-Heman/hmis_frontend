"use client";

import {
  FlaskConical,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  LoaderCircle,
} from "lucide-react";

interface LabOrder {
  id: number;
  test: string;
  status:
    | "PENDING"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "CRITICAL";

  orderedBy: string;
  orderedAt: string;
  turnaround: string;
}

interface Props {
  orders?: LabOrder[];
}

export default function PendingLabOrdersCard({
  orders,
}: Props) {

  const labs =
    orders ??
    [
      {
        id: 1,
        test: "Full Blood Count",
        status: "PENDING",
        orderedBy: "Dr. Heman",
        orderedAt: "09:20 AM",
        turnaround: "45 mins",
      },
      {
        id: 2,
        test: "Malaria Test",
        status: "IN_PROGRESS",
        orderedBy: "Dr. Jane",
        orderedAt: "09:40 AM",
        turnaround: "20 mins",
      },
      {
        id: 3,
        test: "Blood Glucose",
        status: "COMPLETED",
        orderedBy: "Dr. Heman",
        orderedAt: "08:30 AM",
        turnaround: "Completed",
      },
      {
        id: 4,
        test: "Troponin",
        status: "CRITICAL",
        orderedBy: "Dr. Peter",
        orderedAt: "07:55 AM",
        turnaround: "Critical Value",
      },
    ];

  function badge(status: string) {
    switch (status) {

      case "PENDING":
        return "bg-yellow-100 text-yellow-700";

      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-700";

      case "COMPLETED":
        return "bg-green-100 text-green-700";

      case "CRITICAL":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100";
    }
  }

  function icon(status: string) {
    switch (status) {

      case "PENDING":
        return (
          <Clock3
            size={18}
            className="text-yellow-600"
          />
        );

      case "IN_PROGRESS":
        return (
          <LoaderCircle
            size={18}
            className="text-blue-600 animate-spin"
          />
        );

      case "COMPLETED":
        return (
          <CheckCircle2
            size={18}
            className="text-green-600"
          />
        );

      case "CRITICAL":
        return (
          <AlertTriangle
            size={18}
            className="text-red-600"
          />
        );

      default:
        return (
          <FlaskConical
            size={18}
          />
        );
    }
  }

  return (

    <div className="rounded-xl bg-white shadow">

      <div className="border-b px-6 py-5 flex justify-between">

        <div>

          <h2 className="text-lg font-bold">

            Laboratory Orders

          </h2>

          <p className="text-sm text-gray-500">

            Current laboratory workflow

          </p>

        </div>

        <FlaskConical
          size={24}
          className="text-green-700"
        />

      </div>

      <div className="divide-y">

        {labs.map((lab) => (

          <div
            key={lab.id}
            className="p-5 hover:bg-gray-50 transition"
          >

            <div className="flex justify-between">

              <div className="flex gap-3">

                {icon(lab.status)}

                <div>

                  <h3 className="font-semibold">

                    {lab.test}

                  </h3>

                  <p className="text-sm text-gray-500">

                    Ordered by {lab.orderedBy}

                  </p>

                </div>

              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${badge(
                  lab.status
                )}`}
              >
                {lab.status.replace("_", " ")}
              </span>

            </div>

            <div className="mt-4 flex justify-between text-sm text-gray-500">

              <span>

                Ordered: {lab.orderedAt}

              </span>

              <span>

                {lab.turnaround}

              </span>

            </div>

          </div>

        ))}

      </div>

    </div>

  );

}