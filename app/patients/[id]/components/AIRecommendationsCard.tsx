"use client";

import {
  Brain,
  Pill,
  FlaskConical,
  HeartPulse,
  ClipboardCheck,
  AlertTriangle,
} from "lucide-react";

interface Recommendation {
  id: number;
  priority: "HIGH" | "MEDIUM" | "LOW";
  category:
    | "Medication"
    | "Laboratory"
    | "Radiology"
    | "Diagnosis"
    | "Follow Up";

  title: string;
  description: string;
}

interface Props {
  recommendations?: Recommendation[];
}

export default function AIRecommendationsCard({
  recommendations,
}: Props) {

  const data =
    recommendations ??
    [
      {
        id: 1,
        priority: "HIGH",
        category: "Medication",
        title: "Review Antihypertensive Therapy",
        description:
          "Recent blood pressure trends remain elevated.",
      },
      {
        id: 2,
        priority: "MEDIUM",
        category: "Laboratory",
        title: "Request Full Blood Count",
        description:
          "Persistent fatigue may indicate anemia.",
      },
      {
        id: 3,
        priority: "LOW",
        category: "Follow Up",
        title: "Review Patient in 7 Days",
        description:
          "Monitor treatment response.",
      },
    ];

  function icon(category: string) {
    switch (category) {
      case "Medication":
        return <Pill className="text-blue-600" size={18} />;

      case "Laboratory":
        return (
          <FlaskConical
            className="text-green-600"
            size={18}
          />
        );

      case "Diagnosis":
        return (
          <ClipboardCheck
            className="text-purple-600"
            size={18}
          />
        );

      case "Radiology":
        return (
          <HeartPulse
            className="text-orange-600"
            size={18}
          />
        );

      default:
        return (
          <Brain
            className="text-indigo-600"
            size={18}
          />
        );
    }
  }

  function badge(priority: string) {
    switch (priority) {
      case "HIGH":
        return "bg-red-100 text-red-700";

      case "MEDIUM":
        return "bg-yellow-100 text-yellow-700";

      default:
        return "bg-green-100 text-green-700";
    }
  }

  return (
    <div className="rounded-xl bg-white shadow">

      <div className="border-b p-5 flex items-center justify-between">

        <div>

          <h2 className="text-lg font-bold">
            AI Clinical Recommendations
          </h2>

          <p className="text-sm text-gray-500">
            Generated from patient clinical data
          </p>

        </div>

        <Brain
          className="text-indigo-600"
          size={26}
        />

      </div>

      <div className="p-5 space-y-4">

        {data.map((item) => (

          <div
            key={item.id}
            className="rounded-lg border p-4 hover:shadow transition"
          >

            <div className="flex justify-between">

              <div className="flex gap-3">

                {icon(item.category)}

                <div>

                  <h3 className="font-semibold">

                    {item.title}

                  </h3>

                  <p className="text-sm text-gray-600 mt-1">

                    {item.description}

                  </p>

                </div>

              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${badge(
                  item.priority
                )}`}
              >
                {item.priority}
              </span>

            </div>

          </div>

        ))}

        {data.length === 0 && (

          <div className="text-center py-8">

            <AlertTriangle
              className="mx-auto text-gray-400 mb-3"
              size={36}
            />

            <p className="text-gray-500">

              No recommendations available.

            </p>

          </div>

        )}

      </div>

    </div>
  );
}