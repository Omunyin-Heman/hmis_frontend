"use client";

export default function SHAAnalytics() {

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        SHA Analytics

      </h2>

      <div className="space-y-5">

        <div className="flex justify-between">

          <span>Claims Submitted</span>

          <strong>267</strong>

        </div>

        <div className="flex justify-between">

          <span>Pending Approval</span>

          <strong>21</strong>

        </div>

        <div className="flex justify-between">

          <span>Rejected</span>

          <strong>5</strong>

        </div>

      </div>

    </div>

  );

}