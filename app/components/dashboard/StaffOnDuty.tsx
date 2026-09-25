export default function StaffOnDuty() {

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">

        Staff On Duty

      </h2>

      <div className="space-y-4">

        <div className="flex justify-between">

          <span>Doctors</span>

          <span className="font-bold">
            18
          </span>

        </div>

        <div className="flex justify-between">

          <span>Nurses</span>

          <span className="font-bold">
            47
          </span>

        </div>

        <div className="flex justify-between">

          <span>Laboratory</span>

          <span className="font-bold">
            8
          </span>

        </div>

        <div className="flex justify-between">

          <span>Pharmacy</span>

          <span className="font-bold">
            6
          </span>

        </div>

      </div>

    </div>

  );

}