"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  Stethoscope,
  FlaskConical,
  Pill,
  DollarSign,
  ShieldCheck,
  BrainCircuit,
  Briefcase,
  BedDouble,
  ChevronRight,
} from "lucide-react";

const menu = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    items: [["Overview", "/"]],
  },
  {
    title: "Patient Management",
    icon: Users,
    items: [
      ["Patients", "/patients"],
      ["Registration", "/patients/register"],
      ["Appointments", "/appointments"],
      ["Queue", "/queue"],
    ],
  },
  {
    title: "Clinical Services",
    icon: Stethoscope,
    items: [
      ["OPD", "/clinical/opd"],
      ["IPD", "/clinical/ipd"],
      ["Emergency", "/clinical/emergency"],
      ["Theatre", "/clinical/theatre"],
      ["Maternity", "/clinical/maternity"],
      ["Encounters", "/clinical/encounters"],
      ["Nursing", "/clinical/nursing"],
      ["Nutrition", "/nutrition"],
    ],
  },
  {
    title: "Inpatient Management",
    icon: BedDouble,
    items: [
      ["Ward & Bed Management", "/inpatient"],
    ],
  },
  {
    title: "Diagnostics",
    icon: FlaskConical,
    items: [
      ["Laboratory", "/laboratory"],
      ["Laboratory Configuration", "/laboratory/configuration"],
      ["Radiology", "/radiology"],
    ],
  },
  {
    title: "Pharmacy",
    icon: Pill,
    items: [
      ["Dispensing", "/pharmacy"],
      ["Drug Catalogue", "/pharmacy/catalogue"],
      ["Drug Mappings", "/pharmacy/mappings"],
      ["Inventory", "/pharmacy/inventory"],
    ],
  },
  {
    title: "Finance",
    icon: DollarSign,
    items: [
      ["Billing", "/finance/billing"],
      ["Payments", "/finance/payments"],
      ["QuickBooks", "/finance/quickbooks"],
    ],
  },
  {
    title: "Insurance",
    icon: ShieldCheck,
    items: [
      ["SHA", "/insurance/sha"],
      ["Claims", "/insurance/claims"],
      ["Approvals", "/insurance/approvals"],
    ],
  },
  {
    title: "Artificial Intelligence",
    icon: BrainCircuit,
    items: [
      ["Clinical Copilot", "/ai/copilot"],
      ["Decision Engine", "/ai/decision-engine"],
      ["Differential Diagnosis", "/ai/differential"],
      ["Drug Interaction", "/ai/drugs"],
      ["Clinical Summary", "/ai/summary"],
    ],
  },
  {
    title: "Administration",
    icon: Briefcase,
    items: [
      ["Human Resource", "/hr"],
      ["Healthcare Services", "/clinical/service-configuration"],
      ["Supply Chain", "/supply_chain"],
      ["Reports", "/reporting"],
      ["Settings", "/settings"],
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="
        w-80
        min-w-80
        shrink-0
        h-screen
        sticky
        top-0
        flex
        flex-col
        bg-white
        border-r
        border-slate-200
        shadow-xl
      "
    >
      {/* Header */}

      <div className="px-6 py-6 border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-4">
          <div
            className="
              h-12
              w-12
              rounded-2xl
              bg-gradient-to-br
              from-blue-600
              to-cyan-500
              flex
              items-center
              justify-center
              text-white
              text-2xl
              shadow-lg
              shrink-0
            "
          >
            🏥
          </div>

          <div className="min-w-0">
            <h1 className="font-bold text-xl text-slate-800 truncate">
              HMIS Enterprise
            </h1>

            <p className="text-xs text-slate-500 mt-1">
              Hospital Intelligence Platform
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}

      <nav
        className="
          flex-1
          min-h-0
          overflow-y-auto
          px-4
          py-5
        "
      >
        {menu.map((section) => {
          const Icon = section.icon;

          return (
            <div key={section.title} className="mb-7">
              <div
                className="
                  flex
                  items-center
                  gap-2
                  mb-2
                  px-2
                  text-xs
                  uppercase
                  tracking-wider
                  text-slate-500
                  font-semibold
                "
              >
                <Icon size={15} />
                <span>{section.title}</span>
              </div>

              <div className="space-y-1">
                {section.items.map(([label, href]) => {
                  const active =
                    pathname === href ||
                    (href !== "/" &&
                      pathname.startsWith(`${href}/`));

                  return (
                    <Link
                      key={href}
                      href={href}
                      className={`
                        flex
                        items-center
                        justify-between
                        rounded-xl
                        px-4
                        py-2.5
                        text-sm
                        font-medium
                        transition-all
                        duration-200

                        ${
                          active
                            ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md"
                            : "text-slate-700 hover:bg-sky-100 hover:text-blue-700"
                        }
                      `}
                    >
                      <span>{label}</span>

                      <ChevronRight
                        size={15}
                        className={
                          active
                            ? "opacity-100"
                            : "opacity-40"
                        }
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}