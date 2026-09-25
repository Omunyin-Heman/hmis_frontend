export default function HospitalMap() {
  const wards = [
    { name: "ICU", occupied: 9, total: 10, color: "bg-red-500" },
    { name: "Maternity", occupied: 18, total: 20, color: "bg-pink-500" },
    { name: "Medical", occupied: 32, total: 40, color: "bg-blue-500" },
    { name: "Surgical", occupied: 24, total: 30, color: "bg-green-500" },
    { name: "Pediatrics", occupied: 14, total: 20, color: "bg-yellow-500" },
    { name: "Isolation", occupied: 5, total: 8, color: "bg-purple-500" },
  ];

  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-6">
        Hospital Ward Status
      </h2>

      <div className="grid grid-cols-2 gap-4">

        {wards.map((ward) => (

          <div
            key={ward.name}
            className="rounded-xl border p-4"
          >

            <div className="flex justify-between">

              <span className="font-semibold">
                {ward.name}
              </span>

              <span>
                {ward.occupied}/{ward.total}
              </span>

            </div>

            <div className="mt-4 h-3 rounded-full bg-slate-200">

              <div
                className={`${ward.color} h-3 rounded-full`}
                style={{
                  width: `${(ward.occupied / ward.total) * 100}%`,
                }}
              />

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}