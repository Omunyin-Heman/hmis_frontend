interface Props {
  claims: number;
}

export default function InsuranceSummary({
  claims,
}: Props) {
  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-5">
        SHA Insurance
      </h2>

      <div className="text-5xl font-bold text-blue-700">

        {claims}

      </div>

      <p className="mt-2 text-slate-500">

        Pending Claims

      </p>

    </div>
  );
}