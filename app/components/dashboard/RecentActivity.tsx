"use client";

interface Activity {
  activity: string;
  patient: string;
  module: string;
  time: string;
}

interface Props {
  activities: Activity[];
}

export default function RecentActivity({
  activities,
}: Props) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <h2 className="mb-6 text-2xl font-semibold">
        Recent Activity
      </h2>

      <div className="space-y-4">

        {activities.map((activity, index) => (
          <div
            key={index}
            className="border-b border-slate-100 pb-4"
          >
            <div className="font-semibold">
              {activity.activity}
            </div>

            <div className="text-sm text-slate-500">
              {activity.patient}
            </div>

            <div className="mt-1 flex justify-between text-xs text-slate-400">
              <span>{activity.module}</span>
              <span>{activity.time}</span>
            </div>
          </div>
        ))}

      </div>

    </div>
  );
}