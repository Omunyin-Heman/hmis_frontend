"use client";

import { useState } from "react";

import {
  Users,
  Bed,
  FlaskConical,
  DollarSign,
} from "lucide-react";

/* ==========================================================
   CHARTS
========================================================== */

import PatientTrendChart from "./charts/PatientTrendChart";
import AdmissionTrendChart from "./charts/AdmissionTrendChart";
import RevenueTrendChart from "./charts/RevenueTrendChart";
import LaboratoryTrendChart from "./charts/LaboratoryTrendChart";
import RadiologyTrendChart from "./charts/RadiologyTrendChart";

/* ==========================================================
   OPERATIONS
========================================================== */

import BedOccupancy from "./BedOccupancy";
import OPDQueue from "./OPDQueue";
import LaboratoryPanel from "./LaboratoryPanel";
import RadiologyPanel from "./RadiologyPanel";
import PharmacyPanel from "./PharmacyPanel";

/* ==========================================================
   MAIN PANELS
========================================================== */

import AIInsightsPanel from "./AIInsightsPanel";
import AlertsPanel from "./AlertsPanel";
import NotificationsPanel from "./NotificationsPanel";
import RecentActivity from "./RecentActivity";
import QuickActions from "./QuickActions";

/* ==========================================================
   FINANCIAL
========================================================== */

import FinancialSummary from "./FinancialSummary";
import InsuranceSummary from "./InsuranceSummary";
import SystemStatus from "./SystemStatus";

/* ==========================================================
   LIVE OPERATIONS
========================================================== */

import LivePatientFlow from "./LivePatientFlow";
import EmergencyTracker from "./EmergencyTracker";
import WardOccupancy from "./WardOccupancy";
import StaffOnDuty from "./StaffOnDuty";
import WaitingTime from "./WaitingTime";

/* ==========================================================
   AI COMMAND CENTER
========================================================== */

import AICommandCenter from "./AICommandCenter";
import DifferentialDiagnosis from "./DifferentialDiagnosis";
import DrugInteraction from "./DrugInteraction";
import AIPatientSummary from "./AIPatientSummary";
import CriticalAlerts from "./CriticalAlerts";

/* ==========================================================
   HOSPITAL OPERATIONS
========================================================== */

import HospitalMap from "./HospitalMap";
import PatientMovement from "./PatientMovement";
import AmbulanceDispatch from "./AmbulanceDispatch";
import DepartmentPerformance from "./DepartmentPerformance";
import RealtimeKPIs from "./RealtimeKPIs";

/* ==========================================================
   EXECUTIVE ANALYTICS
========================================================== */

import ExecutiveAnalytics from "./ExecutiveAnalytics";
import DoctorPerformance from "./DoctorPerformance";
import BedCommandCenter from "./BedCommandCenter";
import FinanceExecutive from "./FinanceExecutive";
import SHAAnalytics from "./SHAAnalytics";

/* ==========================================================
   PREDICTIVE AI
========================================================== */

import AIPatientRisk from "./AIPatientRisk";
import AIReadmission from "./AIReadmission";
import AISepsisMonitor from "./AISepsisMonitor";
import AIBedPrediction from "./AIBedPrediction";
import AIDrugPrediction from "./AIDrugPrediction";

/* ==========================================================
   FILTER / HOOK
========================================================== */

import DateFilter from "./filters/DateFilter";
import { useDashboard } from "@/app/hooks/useDashboard";

/* ==========================================================
   COMPONENT
========================================================== */

export default function DashboardLayout() {
  const [period, setPeriod] =
    useState("today");

  const {
    data: dashboard,
    loading,
    error,
    reload,
  } = useDashboard(period);

  /* ========================================================
     LOADING
  ======================================================== */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

          <div className="text-xl font-semibold text-slate-700">
            Loading Enterprise HMIS...
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Loading hospital command center data
          </p>
        </div>
      </div>
    );
  }

  /* ========================================================
     SAFETY
  ======================================================== */

  /*
   * useDashboard now always returns a normalized object.
   * These fallbacks provide another layer of protection.
   */

  const statistics =
    dashboard?.statistics ?? {};

  const charts =
    dashboard?.charts ?? {};

  const activities =
    dashboard?.activities ?? [];

  const alerts =
    dashboard?.alerts ?? [];

  const notifications =
    dashboard?.notifications ?? [];

  /* ========================================================
     SAFE STATISTICS
  ======================================================== */

  const patientsToday =
    Number(
      statistics.patients_today ?? 0
    );

  const activeAdmissions =
    Number(
      statistics.active_admissions ?? 0
    );

  const pendingLabOrders =
    Number(
      statistics.pending_lab_orders ?? 0
    );

  const pendingRadiologyOrders =
    Number(
      statistics.pending_radiology_orders ?? 0
    );

  const pendingPrescriptions =
    Number(
      statistics.pending_prescriptions ?? 0
    );

  const encountersToday =
    Number(
      statistics.encounters_today ?? 0
    );

  const todayRevenue =
    Number(
      statistics.today_revenue ?? 0
    );

  const pendingClaims =
    Number(
      statistics.pending_claims ?? 0
    );

  const aiAlerts =
    Number(
      statistics.ai_alerts ?? 0
    );

  /* ========================================================
     KPI CARDS
  ======================================================== */

  const cards = [
    {
      title: "Patients Today",
      value: patientsToday,
      icon: Users,
      color: "bg-blue-600",
    },

    {
      title: "Admissions",
      value: activeAdmissions,
      icon: Bed,
      color: "bg-green-600",
    },

    {
      title: "Laboratory",
      value: pendingLabOrders,
      icon: FlaskConical,
      color: "bg-purple-600",
    },

    {
      title: "Revenue",
      value: `KES ${todayRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "bg-orange-600",
    },
  ];

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <div className="min-h-screen space-y-8 bg-slate-50 p-4 md:p-6 lg:p-8">

      {/* ====================================================
          HEADER
      ==================================================== */}

      <div className="flex flex-col justify-between gap-5 rounded-3xl bg-white p-6 shadow-sm md:flex-row md:items-center">

        <div>
          <h1 className="text-3xl font-bold text-slate-800 md:text-4xl">
            Executive Hospital Command Center
          </h1>

          <p className="mt-2 text-slate-500">
            Enterprise Health Management Information System
          </p>

          {error && (
            <p className="mt-2 text-sm text-amber-600">
              Dashboard data could not be fully refreshed.
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <DateFilter
            value={period}
            onChange={setPeriod}
          />

          <button
            type="button"
            onClick={reload}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* ====================================================
          KPI CARDS
      ==================================================== */}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className={`${card.color} rounded-3xl p-6 text-white shadow-lg`}
            >
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-sm font-medium opacity-90">
                    {card.title}
                  </p>

                  <h2 className="mt-4 text-4xl font-bold">
                    {card.value}
                  </h2>
                </div>

                <Icon
                  size={42}
                  strokeWidth={1.8}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* ====================================================
          CHARTS
      ==================================================== */}

      <section>
        <h2 className="mb-4 text-2xl font-bold text-slate-800">
          Hospital Performance Trends
        </h2>

        <div className="grid gap-6 xl:grid-cols-2">

          <PatientTrendChart
            data={
              charts.patient_trends ?? []
            }
          />

          <AdmissionTrendChart
            data={
              charts.admission_trends ?? []
            }
          />

          <RevenueTrendChart
            data={
              charts.revenue_trends ?? []
            }
          />

          <LaboratoryTrendChart
            data={
              charts.laboratory_workload ?? []
            }
          />

          <RadiologyTrendChart
            data={
              charts.radiology_workload ?? []
            }
          />

        </div>
      </section>

      {/* ====================================================
          OPERATIONS
      ==================================================== */}

      <section>
        <h2 className="mb-4 text-2xl font-bold text-slate-800">
          Hospital Operations
        </h2>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-5">

          <BedOccupancy
            occupied={activeAdmissions}
            total={100}
          />

          <OPDQueue
            waiting={encountersToday}
          />

          <LaboratoryPanel
            pending={pendingLabOrders}
          />

          <RadiologyPanel
            pending={
              pendingRadiologyOrders
            }
          />

          <PharmacyPanel
            pending={
              pendingPrescriptions
            }
          />

        </div>
      </section>

      {/* ====================================================
          FINANCIAL
      ==================================================== */}

      <section>
        <h2 className="mb-4 text-2xl font-bold text-slate-800">
          Financial Overview
        </h2>

        <div className="grid gap-6 xl:grid-cols-3">

          <FinancialSummary
            revenue={todayRevenue}
            claims={pendingClaims}
          />

          <InsuranceSummary
            claims={pendingClaims}
          />

          <SystemStatus />

        </div>
      </section>

      {/* ====================================================
          ACTIVITY / ALERTS
      ==================================================== */}

      <section>
        <h2 className="mb-4 text-2xl font-bold text-slate-800">
          Command Center Activity
        </h2>

        <div className="grid gap-6 xl:grid-cols-3">

          <div className="space-y-6 xl:col-span-2">

            <RecentActivity
              activities={activities}
            />

            <QuickActions />

          </div>

          <div className="space-y-6">

            <AIInsightsPanel
              alerts={aiAlerts}
            />

            <AlertsPanel
              alerts={alerts}
            />

            <NotificationsPanel
              notifications={
                notifications
              }
            />

          </div>

        </div>
      </section>

      {/* ====================================================
          LIVE OPERATIONS
      ==================================================== */}

      <section>
        <h2 className="mb-4 text-2xl font-bold text-slate-800">
          Live Hospital Operations
        </h2>

        <div className="grid gap-6 xl:grid-cols-5">

          <LivePatientFlow
            waiting={18}
            consulting={12}
            completed={54}
          />

          <EmergencyTracker
            critical={3}
            stable={9}
          />

          <WardOccupancy
            occupied={
              activeAdmissions
            }
            total={120}
          />

          <StaffOnDuty />

          <WaitingTime
            minutes={26}
          />

        </div>
      </section>

      {/* ====================================================
          AI COMMAND CENTER
      ==================================================== */}

      <section>
        <h2 className="mb-4 text-2xl font-bold text-slate-800">
          AI Clinical Command Center
        </h2>

        <div className="grid gap-6 xl:grid-cols-5">

          <AICommandCenter
            alerts={aiAlerts}
          />

          <DifferentialDiagnosis />

          <DrugInteraction />

          <AIPatientSummary />

          <CriticalAlerts />

        </div>
      </section>

      {/* ====================================================
          HOSPITAL MOVEMENT
      ==================================================== */}

      <section>
        <h2 className="mb-4 text-2xl font-bold text-slate-800">
          Hospital Flow & Movement
        </h2>

        <div className="grid gap-6 xl:grid-cols-5">

          <HospitalMap />

          <PatientMovement />

          <AmbulanceDispatch />

          <DepartmentPerformance />

          <RealtimeKPIs
            patients={patientsToday}
            admissions={
              activeAdmissions
            }
            revenue={todayRevenue}
          />

        </div>
      </section>

      {/* ====================================================
          EXECUTIVE ANALYTICS
      ==================================================== */}

      <section className="space-y-6">

        <h2 className="text-3xl font-bold text-slate-800">
          Executive Analytics
        </h2>

        <ExecutiveAnalytics />

        <div className="grid gap-6 xl:grid-cols-4">

          <DoctorPerformance />

          <BedCommandCenter />

          <FinanceExecutive />

          <SHAAnalytics />

        </div>

      </section>

      {/* ====================================================
          PREDICTIVE AI
      ==================================================== */}

      <section className="space-y-6">

        <div>
          <h2 className="text-3xl font-bold text-slate-800">
            Predictive AI Intelligence
          </h2>

          <p className="mt-1 text-slate-500">
            Predictive insights for patient risk,
            readmission, sepsis, beds and medication.
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-5">

          <AIPatientRisk />

          <AIReadmission />

          <AISepsisMonitor />

          <AIBedPrediction />

          <AIDrugPrediction />

        </div>

      </section>

      {/* ====================================================
          FOOTER
      ==================================================== */}

      <div className="border-t border-slate-200 pt-6 text-center text-sm text-slate-500">
        © 2026 HMIS Enterprise Edition
      </div>

    </div>
  );
}