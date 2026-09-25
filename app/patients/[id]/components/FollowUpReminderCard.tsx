"use client";

import {
  CalendarClock,
  Bell,
  CheckCircle2,
} from "lucide-react";

interface Reminder {
  id: number;
  title: string;
  date: string;
  clinic: string;
  completed: boolean;
}

interface Props {
  reminders?: Reminder[];
}

export default function FollowUpReminderCard({
  reminders,
}: Props) {

  const data =
    reminders ??
    [
      {
        id: 1,
        title: "Hypertension Review",
        date: "15 Jul 2026",
        clinic: "Medical Clinic",
        completed: false,
      },
      {
        id: 2,
        title: "Repeat Fasting Blood Sugar",
        date: "20 Jul 2026",
        clinic: "Diabetes Clinic",
        completed: false,
      },
      {
        id: 3,
        title: "Nutrition Follow-up",
        date: "25 Jul 2026",
        clinic: "Nutrition Clinic",
        completed: true,
      },
    ];

  return (

    <div className="rounded-xl bg-white shadow">

      <div className="border-b px-6 py-5 flex justify-between">

        <div>

          <h2 className="text-lg font-bold">

            Follow-up Reminders

          </h2>

          <p className="text-sm text-gray-500">

            Upcoming appointments

          </p>

        </div>

        <CalendarClock
          className="text-blue-700"
          size={24}
        />

      </div>

      <div className="divide-y">

        {data.map((item) => (

          <div
            key={item.id}
            className="p-5 flex justify-between items-center"
          >

            <div>

              <h3 className="font-semibold">

                {item.title}

              </h3>

              <p className="text-sm text-gray-500">

                {item.clinic}

              </p>

              <p className="text-sm mt-1">

                {item.date}

              </p>

            </div>

            {item.completed ? (
              <CheckCircle2
                className="text-green-600"
                size={22}
              />
            ) : (
              <Bell
                className="text-orange-600"
                size={22}
              />
            )}

          </div>

        ))}

      </div>

    </div>

  );

}