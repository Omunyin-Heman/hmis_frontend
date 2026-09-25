interface Props {
  waiting: number;
  consulting: number;
  completed: number;
}

export default function LivePatientFlow({
  waiting,
  consulting,
  completed,
}: Props) {
  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">
        Live Patient Flow
      </h2>

      <div className="space-y-5">

        <div className="flex justify-between">
          <span>Waiting</span>
          <span className="font-bold text-orange-600">
            {waiting}
          </span>
        </div>

        <div className="flex justify-between">
          <span>Consultation</span>
          <span className="font-bold text-blue-600">
            {consulting}
          </span>
        </div>

        <div className="flex justify-between">
          <span>Completed</span>
          <span className="font-bold text-green-600">
            {completed}
          </span>
        </div>

      </div>

    </div>
  );
}