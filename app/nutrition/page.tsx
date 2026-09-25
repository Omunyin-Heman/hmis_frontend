"use client";

import Link from "next/link";
import {
  Activity,
  Apple,
  ArrowRight,
  BarChart3,
  ChefHat,
  ClipboardList,
  FileText,
  HeartPulse,
  LineChart,
  Plus,
  Salad,
  Stethoscope,
  Ticket,
  Utensils,
  Users,
  Scale,
  AlertTriangle,
  CheckCircle2,
  Clock3,
} from "lucide-react";

/* ============================================================
   TYPES
============================================================ */

type StatCardProps = {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  iconClassName: string;
};

type ModuleCardProps = {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
};

type WorkflowItem = {
  number: string;
  title: string;
  description: string;
  href: string;
};

/* ============================================================
   WORKFLOW
============================================================ */

const workflow: WorkflowItem[] = [
  {
    number: "01",
    title: "Nutrition Assessment",
    description:
      "Assess anthropometry, dietary intake, clinical status and nutrition-related risks.",
    href: "/nutrition/assessments",
  },
  {
    number: "02",
    title: "Nutrition Diagnosis",
    description:
      "Identify and document nutrition problems using a structured nutrition diagnosis.",
    href: "/nutrition/diagnoses",
  },
  {
    number: "03",
    title: "Diet Order",
    description:
      "Create therapeutic and patient-specific diet orders for admitted patients.",
    href: "/nutrition/diet-orders",
  },
  {
    number: "04",
    title: "Nutrition Intervention",
    description:
      "Document counselling, dietary interventions and nutrition treatment plans.",
    href: "/nutrition/interventions",
  },
  {
    number: "05",
    title: "Kitchen Production",
    description:
      "Coordinate daily hospital meal production according to active diet orders.",
    href: "/nutrition/kitchen-production",
  },
  {
    number: "06",
    title: "Meal Tickets",
    description:
      "Generate and manage patient meal tickets for scheduled meals.",
    href: "/nutrition/meal-tickets",
  },
  {
    number: "07",
    title: "Meal Intake",
    description:
      "Record patient meal consumption and monitor nutritional intake.",
    href: "/nutrition/meal-intake",
  },
  {
    number: "08",
    title: "Nutrition Monitoring",
    description:
      "Track weight, intake, tolerance, outcomes and follow-up reviews.",
    href: "/nutrition/monitoring",
  },
];

/* ============================================================
   MODULES
============================================================ */

const modules: ModuleCardProps[] = [
  {
    title: "Nutrition Assessments",
    description:
      "Clinical nutrition assessment, anthropometry and screening.",
    href: "/nutrition/assessments",
    icon: <ClipboardList className="h-5 w-5" />,
  },
  {
    title: "Nutrition Diagnoses",
    description:
      "Nutrition diagnosis and nutrition-related problem documentation.",
    href: "/nutrition/diagnoses",
    icon: <Stethoscope className="h-5 w-5" />,
  },
  {
    title: "Diet Orders",
    description:
      "Therapeutic diets and patient-specific dietary prescriptions.",
    href: "/nutrition/diet-orders",
    icon: <Utensils className="h-5 w-5" />,
  },
  {
    title: "Interventions",
    description:
      "Nutrition counselling and intervention management.",
    href: "/nutrition/interventions",
    icon: <Salad className="h-5 w-5" />,
  },
  {
    title: "Kitchen Production",
    description:
      "Hospital kitchen production and meal scheduling.",
    href: "/nutrition/kitchen-production",
    icon: <ChefHat className="h-5 w-5" />,
  },
  {
    title: "Meal Tickets",
    description:
      "Patient meal ticket generation and assignment.",
    href: "/nutrition/meal-tickets",
    icon: <Ticket className="h-5 w-5" />,
  },
  {
    title: "Meal Intake",
    description:
      "Patient meal consumption and intake recording.",
    href: "/nutrition/meal-intake",
    icon: <BarChart3 className="h-5 w-5" />,
  },
  {
    title: "Monitoring",
    description:
      "Nutrition follow-up, outcomes and progress monitoring.",
    href: "/nutrition/monitoring",
    icon: <LineChart className="h-5 w-5" />,
  },
];

/* ============================================================
   PAGE
============================================================ */

export default function NutritionPage() {
  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 md:p-6">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Apple className="h-7 w-7" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  Nutrition & Dietetics
                </h1>

                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  Clinical Service
                </span>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Clinical nutrition management, therapeutic diets and
                inpatient food service operations.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/nutrition/assessments"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              New Assessment
            </Link>

            <Link
              href="/nutrition/diet-orders"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Utensils className="h-4 w-4" />
              Diet Orders
            </Link>
          </div>
        </div>
      </section>

      {/* ======================================================
          KPI CARDS
      ====================================================== */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Active Nutrition Patients"
          value="—"
          subtitle="Currently under nutrition care"
          icon={<Users className="h-5 w-5" />}
          iconClassName="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Pending Assessments"
          value="—"
          subtitle="Patients awaiting assessment"
          icon={<ClipboardList className="h-5 w-5" />}
          iconClassName="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Active Diet Orders"
          value="—"
          subtitle="Current therapeutic diets"
          icon={<Utensils className="h-5 w-5" />}
          iconClassName="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Meal Intake Reviews"
          value="—"
          subtitle="Today's intake monitoring"
          icon={<Activity className="h-5 w-5" />}
          iconClassName="bg-purple-50 text-purple-600"
        />

      </section>

      {/* ======================================================
          CLINICAL OVERVIEW
      ====================================================== */}

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Patient care status */}

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">

          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="font-semibold text-slate-900">
                Nutrition Care Overview
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Current nutrition service activity
              </p>
            </div>

            <HeartPulse className="h-5 w-5 text-emerald-600" />
          </div>

          <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">

            <OverviewItem
              icon={<ClipboardList className="h-5 w-5" />}
              title="Assessments"
              description="Patients requiring nutritional assessment"
              status="Pending"
              statusClass="bg-amber-50 text-amber-700"
              href="/nutrition/assessments"
            />

            <OverviewItem
              icon={<Scale className="h-5 w-5" />}
              title="Nutrition Monitoring"
              description="Weight and nutrition outcome follow-up"
              status="Review"
              statusClass="bg-blue-50 text-blue-700"
              href="/nutrition/monitoring"
            />

            <OverviewItem
              icon={<Utensils className="h-5 w-5" />}
              title="Diet Orders"
              description="Therapeutic diets currently prescribed"
              status="Active"
              statusClass="bg-emerald-50 text-emerald-700"
              href="/nutrition/diet-orders"
            />

            <OverviewItem
              icon={<ChefHat className="h-5 w-5" />}
              title="Kitchen Production"
              description="Meals scheduled for hospital production"
              status="Today"
              statusClass="bg-purple-50 text-purple-700"
              href="/nutrition/kitchen-production"
            />

          </div>
        </div>

        {/* Alerts */}

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-semibold text-slate-900">
              Nutrition Alerts
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Items requiring attention
            </p>
          </div>

          <div className="space-y-3 p-6">

            <AlertItem
              icon={<AlertTriangle className="h-4 w-4" />}
              title="Pending assessments"
              description="Patients may require nutrition screening."
              className="bg-amber-50 text-amber-700"
              href="/nutrition/assessments"
            />

            <AlertItem
              icon={<Clock3 className="h-4 w-4" />}
              title="Meal intake reviews"
              description="Review incomplete meal intake records."
              className="bg-blue-50 text-blue-700"
              href="/nutrition/meal-intake"
            />

            <AlertItem
              icon={<CheckCircle2 className="h-4 w-4" />}
              title="Diet order verification"
              description="Review active therapeutic diet orders."
              className="bg-emerald-50 text-emerald-700"
              href="/nutrition/diet-orders"
            />

          </div>
        </div>

      </section>

      {/* ======================================================
          WORKFLOW
      ====================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Nutrition Care Process
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Follow the clinical nutrition workflow from assessment through
            monitoring and outcome evaluation.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2 xl:grid-cols-4">

          {workflow.map((step) => (
            <WorkflowCard key={step.number} {...step} />
          ))}

        </div>
      </section>

      {/* ======================================================
          MODULES
      ====================================================== */}

      <section>

        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Nutrition Modules
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Clinical nutrition and food service management functions.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {modules.map((module) => (
            <ModuleCard key={module.href} {...module} />
          ))}

        </div>
      </section>

      {/* ======================================================
          QUICK ACTIONS
      ====================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold text-slate-900">
            Quick Actions
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 p-6 sm:grid-cols-2 lg:grid-cols-4">

          <QuickAction
            title="New Assessment"
            href="/nutrition/assessments"
            icon={<ClipboardList className="h-5 w-5" />}
          />

          <QuickAction
            title="Create Diet Order"
            href="/nutrition/diet-orders"
            icon={<Utensils className="h-5 w-5" />}
          />

          <QuickAction
            title="Meal Production"
            href="/nutrition/kitchen-production"
            icon={<ChefHat className="h-5 w-5" />}
          />

          <QuickAction
            title="Record Meal Intake"
            href="/nutrition/meal-intake"
            icon={<BarChart3 className="h-5 w-5" />}
          />

        </div>
      </section>

    </div>
  );
}

/* ============================================================
   STAT CARD
============================================================ */

function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconClassName,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-start justify-between">

        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {subtitle}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClassName}`}
        >
          {icon}
        </div>

      </div>
    </div>
  );
}

/* ============================================================
   OVERVIEW ITEM
============================================================ */

function OverviewItem({
  icon,
  title,
  description,
  status,
  statusClass,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  status: string;
  statusClass: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-slate-200 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/30"
    >
      <div className="flex items-start justify-between">

        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 group-hover:bg-emerald-50 group-hover:text-emerald-600">
          {icon}
        </div>

        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusClass}`}
        >
          {status}
        </span>

      </div>

      <h3 className="mt-4 font-semibold text-slate-900">
        {title}
      </h3>

      <p className="mt-1 text-xs leading-5 text-slate-500">
        {description}
      </p>

      <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-600">
        Open
        <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}

/* ============================================================
   ALERT
============================================================ */

function AlertItem({
  icon,
  title,
  description,
  className,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  className: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex gap-3 rounded-xl border border-slate-200 p-3 transition hover:bg-slate-50"
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${className}`}
      >
        {icon}
      </div>

      <div>
        <p className="text-sm font-semibold text-slate-800">
          {title}
        </p>

        <p className="mt-0.5 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </Link>
  );
}

/* ============================================================
   WORKFLOW CARD
============================================================ */

function WorkflowCard({
  number,
  title,
  description,
  href,
}: WorkflowItem) {
  return (
    <Link
      href={href}
      className="group relative rounded-xl border border-slate-200 p-4 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/20 hover:shadow-sm"
    >
      <div className="flex items-start gap-3">

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
          {number}
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900 group-hover:text-emerald-700">
            {title}
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            {description}
          </p>
        </div>

      </div>

      <ArrowRight className="absolute bottom-4 right-4 h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
    </Link>
  );
}

/* ============================================================
   MODULE CARD
============================================================ */

function ModuleCard({
  title,
  description,
  href,
  icon,
}: ModuleCardProps) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
    >
      <div className="flex items-center justify-between">

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition group-hover:bg-emerald-50 group-hover:text-emerald-600">
          {icon}
        </div>

        <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600" />

      </div>

      <h3 className="mt-4 text-sm font-semibold text-slate-900 group-hover:text-emerald-700">
        {title}
      </h3>

      <p className="mt-2 text-xs leading-5 text-slate-500">
        {description}
      </p>

    </Link>
  );
}

/* ============================================================
   QUICK ACTION
============================================================ */

function QuickAction({
  title,
  href,
  icon,
}: {
  title: string;
  href: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
        {icon}
      </div>

      {title}

      <ArrowRight className="ml-auto h-4 w-4" />
    </Link>
  );
}