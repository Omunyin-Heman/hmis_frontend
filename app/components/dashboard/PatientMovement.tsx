export default function PatientMovement() {

  const movements = [

    "Registration → OPD",

    "OPD → Laboratory",

    "Laboratory → Pharmacy",

    "Emergency → ICU",

    "Ward → Discharge",

  ];

  return (

    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="text-xl font-bold mb-5">

        Live Patient Movement

      </h2>

      <div className="space-y-3">

        {movements.map((movement) => (

          <div
            key={movement}
            className="rounded-xl bg-slate-50 border p-3"
          >

            {movement}

          </div>

        ))}

      </div>

    </div>

  );

}