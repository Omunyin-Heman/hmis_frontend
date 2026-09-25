interface Props {
  alerts: number;
}

export default function AICommandCenter({
  alerts,
}: Props) {
  return (
    <div className="rounded-3xl bg-gradient-to-br from-blue-700 to-cyan-600 p-7 text-white shadow-xl">

      <h2 className="text-2xl font-bold">

        Clinical AI Copilot

      </h2>

      <p className="mt-3 opacity-90">

        AI continuously monitors patient encounters,
        laboratory results, medication safety,
        admissions and clinical workflows.

      </p>

      <div className="mt-8 text-5xl font-bold">

        {alerts}

      </div>

      <p className="mt-2">

        Active AI Alerts

      </p>

      <button
        className="
        mt-8
        w-full
        rounded-xl
        bg-white
        py-3
        font-semibold
        text-blue-700
        hover:bg-slate-100
        "
      >
        Launch Clinical Copilot
      </button>

    </div>
  );
}