"use client";

import Link from "next/link";

const actions = [
  {
    title: "Register Patient",
    href: "/patients/register",
  },
  {
    title: "New Encounter",
    href: "/clinical/encounters",
  },
  {
    title: "Laboratory",
    href: "/laboratory",
  },
  {
    title: "Radiology",
    href: "/radiology",
  },
  {
    title: "Pharmacy",
    href: "/pharmacy",
  },
  {
    title: "Finance",
    href: "/finance",
  },
];

export default function QuickActions() {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <h2 className="mb-6 text-2xl font-semibold">
        Quick Actions
      </h2>

      <div className="grid grid-cols-2 gap-4">

        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center transition hover:bg-blue-600 hover:text-white"
          >
            {action.title}
          </Link>
        ))}

      </div>

    </div>
  );
}