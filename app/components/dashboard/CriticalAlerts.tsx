export default function CriticalAlerts() {

  const alerts = [

    "3 Critical Laboratory Results",

    "2 STAT Radiology Orders",

    "1 ICU Bed Remaining",

    "High OPD Waiting Time",

  ];

  return (

    <div className="rounded-3xl border border-red-300 bg-red-50 p-6 shadow-sm">

      <h2 className="text-xl font-bold text-red-700 mb-5">

        Critical Hospital Alerts

      </h2>

      <div className="space-y-3">

        {alerts.map((alert) => (

          <div
            key={alert}
            className="rounded-xl bg-white p-3"
          >

            {alert}

          </div>

        ))}

      </div>

    </div>

  );

}