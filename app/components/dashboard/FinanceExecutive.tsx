"use client";

export default function FinanceExecutive() {

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        Executive Finance

      </h2>

      <div className="space-y-5">

        <div className="flex justify-between">

          <span>Revenue Today</span>

          <strong>KES 245,600</strong>

        </div>

        <div className="flex justify-between">

          <span>Outstanding Bills</span>

          <strong>KES 1.3M</strong>

        </div>

        <div className="flex justify-between">

          <span>QuickBooks Sync</span>

          <strong className="text-green-600">

            Active

          </strong>

        </div>

      </div>

    </div>

  );

}