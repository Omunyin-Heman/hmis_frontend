export default function SystemStatus() {
  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-5">

        HMIS Status

      </h2>

      <div className="space-y-3">

        <div className="flex justify-between">

          <span>Clinical</span>

          <span className="text-green-600 font-semibold">
            Online
          </span>

        </div>

        <div className="flex justify-between">

          <span>Laboratory</span>

          <span className="text-green-600 font-semibold">
            Online
          </span>

        </div>

        <div className="flex justify-between">

          <span>Radiology</span>

          <span className="text-green-600 font-semibold">
            Online
          </span>

        </div>

        <div className="flex justify-between">

          <span>AI Engine</span>

          <span className="text-blue-600 font-semibold">
            Ready
          </span>

        </div>

      </div>

    </div>
  );
}