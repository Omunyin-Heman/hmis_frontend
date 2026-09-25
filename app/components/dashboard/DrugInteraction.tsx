export default function DrugInteraction() {

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        Drug Interaction Monitor

      </h2>

      <div className="rounded-xl border border-red-200 bg-red-50 p-4">

        <div className="font-bold text-red-700">

          High Severity

        </div>

        <div className="mt-2 text-sm">

          Warfarin +
          Ciprofloxacin detected.

        </div>

      </div>

    </div>

  );

}