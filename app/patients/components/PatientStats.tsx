"use client";

interface Props {
  total: number;
}

export default function PatientStats({
  total,
}: Props) {
  return (
    <div className="grid grid-cols-4 gap-6 mb-6">

      <div className="bg-white rounded-xl shadow p-5">

        <p className="text-gray-500 text-sm">
          Total Patients
        </p>

        <h2 className="text-3xl font-bold">
          {total}
        </h2>

      </div>

      <div className="bg-white rounded-xl shadow p-5">

        <p className="text-gray-500 text-sm">
          Today&apos;s Visits
        </p>

        <h2 className="text-3xl font-bold">
          0
        </h2>

      </div>

      <div className="bg-white rounded-xl shadow p-5">

        <p className="text-gray-500 text-sm">
          Admissions
        </p>

        <h2 className="text-3xl font-bold">
          0
        </h2>

      </div>

      <div className="bg-white rounded-xl shadow p-5">

        <p className="text-gray-500 text-sm">
          Appointments
        </p>

        <h2 className="text-3xl font-bold">
          0
        </h2>

      </div>

    </div>
  );
}