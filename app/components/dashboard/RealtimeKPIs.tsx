interface Props {
  patients: number;
  admissions: number;
  revenue: string | number;
}

export default function RealtimeKPIs({
  patients,
  admissions,
  revenue,
}: Props) {

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        Real-Time Hospital KPIs

      </h2>

      <div className="space-y-5">

        <div className="flex justify-between">

          <span>Patients Today</span>

          <strong>{patients}</strong>

        </div>

        <div className="flex justify-between">

          <span>Admissions</span>

          <strong>{admissions}</strong>

        </div>

        <div className="flex justify-between">

          <span>Revenue</span>

          <strong>KES {revenue}</strong>

        </div>

      </div>

    </div>

  );

}