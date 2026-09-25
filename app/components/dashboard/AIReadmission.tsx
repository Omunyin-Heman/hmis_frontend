"use client";

export default function AIReadmission() {

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        Readmission Prediction

      </h2>

      <div className="space-y-4">

        <div className="flex justify-between">

          <span>High Risk</span>

          <strong className="text-red-600">

            12 Patients

          </strong>

        </div>

        <div className="flex justify-between">

          <span>Medium Risk</span>

          <strong className="text-orange-500">

            24 Patients

          </strong>

        </div>

        <div className="flex justify-between">

          <span>Low Risk</span>

          <strong className="text-green-600">

            176 Patients

          </strong>

        </div>

      </div>

    </div>

  );

}