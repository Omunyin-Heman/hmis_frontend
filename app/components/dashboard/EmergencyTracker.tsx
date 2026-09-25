interface Props {
  critical: number;
  stable: number;
}

export default function EmergencyTracker({
  critical,
  stable,
}: Props) {
  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        Emergency Department

      </h2>

      <div className="space-y-4">

        <div className="flex justify-between">

          <span>Critical</span>

          <span className="font-bold text-red-600">
            {critical}
          </span>

        </div>

        <div className="flex justify-between">

          <span>Stable</span>

          <span className="font-bold text-green-600">
            {stable}
          </span>

        </div>

      </div>

    </div>
  );
}