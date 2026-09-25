interface Props {
  revenue: string | number;
  claims: number;
}

export default function FinancialSummary({
  revenue,
  claims,
}: Props) {
  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold mb-5">
        Finance Overview
      </h2>

      <div className="space-y-5">

        <div className="flex justify-between">

          <span>Today's Revenue</span>

          <span className="font-bold text-green-700">
            KES {revenue}
          </span>

        </div>

        <div className="flex justify-between">

          <span>Pending Claims</span>

          <span className="font-bold text-orange-600">
            {claims}
          </span>

        </div>

      </div>
    </div>
  );
}