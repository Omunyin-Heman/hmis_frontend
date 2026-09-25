export default function AmbulanceDispatch() {

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-5">

        Ambulance Dispatch

      </h2>

      <div className="space-y-4">

        <div className="flex justify-between">

          <span>Available</span>

          <span className="font-bold text-green-600">
            4
          </span>

        </div>

        <div className="flex justify-between">

          <span>On Mission</span>

          <span className="font-bold text-orange-600">
            2
          </span>

        </div>

        <div className="flex justify-between">

          <span>Maintenance</span>

          <span className="font-bold text-red-600">
            1
          </span>

        </div>

      </div>

    </div>

  );

}