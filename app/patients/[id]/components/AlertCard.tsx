"use client";

interface Props {
  alerts?: string[];
}

export default function AlertCard({ alerts = [] }: Props) {
  return (
    <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-5">

      <h3 className="font-bold text-yellow-700">
        Clinical Alerts
      </h3>

      {alerts.length === 0 ? (
        <p className="mt-3">
          No active alerts
        </p>
      ) : (
        <ul className="list-disc ml-5 mt-3">
          {alerts.map((alert, index) => (
            <li key={index}>{alert}</li>
          ))}
        </ul>
      )}

    </div>
  );
}