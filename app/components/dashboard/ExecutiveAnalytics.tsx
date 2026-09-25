"use client";

import {
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
} from "lucide-react";

export default function ExecutiveAnalytics() {
  const metrics = [
    {
      title: "Patient Growth",
      value: "+14.8%",
      icon: TrendingUp,
      color: "text-green-600",
    },
    {
      title: "Revenue Growth",
      value: "+8.6%",
      icon: DollarSign,
      color: "text-blue-600",
    },
    {
      title: "Bed Utilization",
      value: "91%",
      icon: Activity,
      color: "text-orange-600",
    },
    {
      title: "Readmission",
      value: "-2.3%",
      icon: TrendingDown,
      color: "text-red-600",
    },
  ];

  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="mb-6 text-2xl font-bold">

        Executive Analytics

      </h2>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">

        {metrics.map((metric) => {

          const Icon = metric.icon;

          return (

            <div
              key={metric.title}
              className="rounded-2xl border p-5"
            >

              <div className="flex justify-between">

                <div>

                  <p className="text-slate-500">

                    {metric.title}

                  </p>

                  <h3 className="mt-3 text-3xl font-bold">

                    {metric.value}

                  </h3>

                </div>

                <Icon
                  className={metric.color}
                  size={34}
                />

              </div>

            </div>

          );

        })}

      </div>

    </div>
  );
}