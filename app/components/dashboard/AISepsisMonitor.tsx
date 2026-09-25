"use client";

export default function AISepsisMonitor() {

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        Sepsis Early Warning

      </h2>

      <div className="space-y-4">

        <div className="rounded-xl bg-red-50 border border-red-200 p-4">

          3 Patients require immediate review.

        </div>

        <div className="rounded-xl bg-orange-50 border border-orange-200 p-4">

          7 Patients require monitoring.

        </div>

      </div>

    </div>

  );

}