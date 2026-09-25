interface Props {
  minutes: number;
}

export default function WaitingTime({
  minutes,
}: Props) {

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-5">

        Average Waiting Time

      </h2>

      <div className="text-6xl font-bold text-cyan-700">

        {minutes}

      </div>

      <p className="text-slate-500 mt-2">

        Minutes

      </p>

    </div>

  );

}