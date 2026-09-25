"use client";

export default function BedCommandCenter() {

  const wards = [

    ["ICU", 90],

    ["Medical", 82],

    ["Surgical", 77],

    ["Pediatrics", 65],

    ["Maternity", 93],

  ];

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        Bed Management Center

      </h2>

      <div className="space-y-5">

        {wards.map(([ward, percent]) => (

          <div key={String(ward)}>

            <div className="flex justify-between mb-1">

              <span>{ward}</span>

              <span>{percent}%</span>

            </div>

            <div className="h-3 rounded-full bg-slate-200">

              <div
                className="h-3 rounded-full bg-emerald-600"
                style={{ width: `${percent}%` }}
              />

            </div>

          </div>

        ))}

      </div>

    </div>

  );

}