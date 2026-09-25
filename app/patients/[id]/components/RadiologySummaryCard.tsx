"use client";

import {
  Scan,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  ImageIcon,
} from "lucide-react";

interface RadiologyStudy {
  id: number;
  study: string;
  modality: string;
  status: "ORDERED" | "IN_PROGRESS" | "REPORTED" | "CRITICAL";
  radiologist: string;
  impression: string;
}

interface Props {
  studies?: RadiologyStudy[];
}

export default function RadiologySummaryCard({
  studies,
}: Props) {

  const data =
    studies ??
    [
      {
        id: 1,
        study: "Chest X-Ray",
        modality: "X-Ray",
        status: "REPORTED",
        radiologist: "Dr. Michael",
        impression: "No active lung disease.",
      },
      {
        id: 2,
        study: "Abdominal Ultrasound",
        modality: "Ultrasound",
        status: "IN_PROGRESS",
        radiologist: "Dr. Grace",
        impression: "Awaiting report",
      },
      {
        id: 3,
        study: "CT Brain",
        modality: "CT",
        status: "ORDERED",
        radiologist: "",
        impression: "Pending acquisition",
      },
    ];

  function badge(status: string) {
    switch (status) {
      case "ORDERED":
        return "bg-yellow-100 text-yellow-700";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-700";
      case "REPORTED":
        return "bg-green-100 text-green-700";
      case "CRITICAL":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100";
    }
  }

  function icon(status: string) {
    switch (status) {
      case "ORDERED":
        return <Clock3 className="text-yellow-600" size={18} />;
      case "IN_PROGRESS":
        return <Scan className="text-blue-600" size={18} />;
      case "REPORTED":
        return <CheckCircle2 className="text-green-600" size={18} />;
      case "CRITICAL":
        return <AlertTriangle className="text-red-600" size={18} />;
      default:
        return <ImageIcon size={18} />;
    }
  }

  return (
    <div className="rounded-xl bg-white shadow">

      <div className="border-b px-6 py-5 flex justify-between">

        <div>

          <h2 className="text-lg font-bold">
            Radiology Summary
          </h2>

          <p className="text-sm text-gray-500">
            Imaging studies and reports
          </p>

        </div>

        <ImageIcon className="text-indigo-700" size={24} />

      </div>

      <div className="divide-y">

        {data.map((item) => (

          <div
            key={item.id}
            className="p-5 hover:bg-gray-50"
          >

            <div className="flex justify-between">

              <div className="flex gap-3">

                {icon(item.status)}

                <div>

                  <h3 className="font-semibold">

                    {item.study}

                  </h3>

                  <p className="text-sm text-gray-500">

                    {item.modality}

                  </p>

                  <p className="text-sm mt-2">

                    {item.impression}

                  </p>

                </div>

              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${badge(item.status)}`}
              >
                {item.status.replace("_", " ")}
              </span>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}