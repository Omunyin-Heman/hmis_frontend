"use client";

export default function AIBedPrediction() {

  const days = [

    ["Tomorrow", 92],

    ["Day 2", 95],

    ["Day 3", 98],

    ["Day 4", 89],

    ["Day 5", 84],

    ["Day 6", 80],

    ["Day 7", 82],

  ];

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        AI Bed Occupancy Forecast

      </h2>

      <div className="space-y-4">

        {days.map(([day, value]) => (

          <div key={String(day)}>

            <div className="flex justify-between mb-1">

              <span>{day}</span>

              <span>{value}%</span>

            </div>

            <div className="h-3 rounded-full bg-slate-200">

              <div
                className="h-3 rounded-full bg-blue-600"
                style={{ width: `${value}%` }}
              />

            </div>

          </div>

        ))}

      </div>

    </div>

  );

}