"use client";

import { Bell } from "lucide-react";

interface Notification {
  title: string;
  message: string;
}

interface Props {
  notifications: Notification[];
}

export default function NotificationsPanel({
  notifications,
}: Props) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="mb-6 flex items-center gap-3">

        <Bell className="text-blue-600" />

        <h2 className="text-2xl font-semibold">
          Notifications
        </h2>

      </div>

      <div className="space-y-4">

        {notifications.map((item, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-100 bg-slate-50 p-4"
          >
            <div className="font-semibold">
              {item.title}
            </div>

            <div className="mt-1 text-sm text-slate-500">
              {item.message}
            </div>
          </div>
        ))}

      </div>

    </div>
  );
}