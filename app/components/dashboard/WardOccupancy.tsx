interface Props {
  occupied: number;
  total: number;
}

export default function WardOccupancy({
  occupied,
  total,
}: Props) {

  const percentage = Math.round(
    (occupied / total) * 100
  );

  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        Ward Occupancy

      </h2>

      <div className="text-5xl font-bold text-blue-700">

        {percentage}%

      </div>

      <div className="mt-5 h-4 rounded-full bg-slate-200">

        <div
          className="h-4 rounded-full bg-blue-600"
          style={{
            width: `${percentage}%`,
          }}
        />

      </div>

      <p className="mt-4 text-slate-500">

        {occupied} of {total} beds occupied

      </p>

    </div>
  );
}