"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { fetchWithAuth } from "@/app/lib/api";
import useAutoRefresh from "./useAutoRefresh";
import useDashboardSocket from "./useDashboardSocket";

/* ==========================================================
   DASHBOARD TYPES
========================================================== */

export interface DashboardStatistics {
  patients_today: number;
  active_admissions: number;
  pending_lab_orders: number;
  pending_radiology_orders: number;
  pending_prescriptions: number;
  encounters_today: number;
  today_revenue: number;
  pending_claims: number;
  ai_alerts: number;
}

export interface DashboardCharts {
  patient_trends: any[];
  admission_trends: any[];
  revenue_trends: any[];
  laboratory_workload: any[];
  radiology_workload: any[];
}

export interface DashboardData {
  statistics: DashboardStatistics;
  charts: DashboardCharts;
  activities: any[];
  alerts: any[];
  notifications: any[];
}

/* ==========================================================
   DEFAULT DASHBOARD
========================================================== */

const DEFAULT_DASHBOARD: DashboardData = {
  statistics: {
    patients_today: 0,
    active_admissions: 0,
    pending_lab_orders: 0,
    pending_radiology_orders: 0,
    pending_prescriptions: 0,
    encounters_today: 0,
    today_revenue: 0,
    pending_claims: 0,
    ai_alerts: 0,
  },

  charts: {
    patient_trends: [],
    admission_trends: [],
    revenue_trends: [],
    laboratory_workload: [],
    radiology_workload: [],
  },

  activities: [],
  alerts: [],
  notifications: [],
};

/* ==========================================================
   NORMALIZE BACKEND RESPONSE
========================================================== */

function normalizeDashboard(
  result: any
): DashboardData {
  /*
   * Some Django APIs may return:
   *
   * {
   *   statistics: {...},
   *   charts: {...}
   * }
   *
   * Others may wrap the response:
   *
   * {
   *   data: {
   *      statistics: {...}
   *   }
   * }
   *
   * Support both.
   */

  const source =
    result?.data &&
    typeof result.data === "object"
      ? result.data
      : result ?? {};

  const statistics =
    source.statistics &&
    typeof source.statistics === "object"
      ? source.statistics
      : {};

  const charts =
    source.charts &&
    typeof source.charts === "object"
      ? source.charts
      : {};

  return {
    statistics: {
      patients_today:
        Number(statistics.patients_today ?? 0),

      active_admissions:
        Number(statistics.active_admissions ?? 0),

      pending_lab_orders:
        Number(statistics.pending_lab_orders ?? 0),

      pending_radiology_orders:
        Number(
          statistics.pending_radiology_orders ?? 0
        ),

      pending_prescriptions:
        Number(
          statistics.pending_prescriptions ?? 0
        ),

      encounters_today:
        Number(statistics.encounters_today ?? 0),

      today_revenue:
        Number(statistics.today_revenue ?? 0),

      pending_claims:
        Number(statistics.pending_claims ?? 0),

      ai_alerts:
        Number(statistics.ai_alerts ?? 0),
    },

    charts: {
      patient_trends:
        Array.isArray(charts.patient_trends)
          ? charts.patient_trends
          : [],

      admission_trends:
        Array.isArray(charts.admission_trends)
          ? charts.admission_trends
          : [],

      revenue_trends:
        Array.isArray(charts.revenue_trends)
          ? charts.revenue_trends
          : [],

      laboratory_workload:
        Array.isArray(
          charts.laboratory_workload
        )
          ? charts.laboratory_workload
          : [],

      radiology_workload:
        Array.isArray(
          charts.radiology_workload
        )
          ? charts.radiology_workload
          : [],
    },

    activities: Array.isArray(source.activities)
      ? source.activities
      : [],

    alerts: Array.isArray(source.alerts)
      ? source.alerts
      : [],

    notifications: Array.isArray(
      source.notifications
    )
      ? source.notifications
      : [],
  };
}

/* ==========================================================
   HOOK
========================================================== */

export function useDashboard(period: string) {
  const [data, setData] =
    useState<DashboardData>(
      DEFAULT_DASHBOARD
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  /* ========================================================
     LOAD DASHBOARD
  ======================================================== */

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await fetchWithAuth(
        `/dashboard/?period=${encodeURIComponent(
          period
        )}`
      );

      /*
       * Normalize everything coming from Django.
       */
      const normalized =
        normalizeDashboard(result);

      setData(normalized);
    } catch (error) {
      console.error(
        "Failed to load dashboard:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load dashboard"
      );

      /*
       * IMPORTANT:
       *
       * Keep the dashboard alive even when the API
       * temporarily fails.
       */
      setData(DEFAULT_DASHBOARD);
    } finally {
      setLoading(false);
    }
  }, [period]);

  /* ========================================================
     INITIAL LOAD
  ======================================================== */

  useEffect(() => {
    load();
  }, [load]);

  /* ========================================================
     AUTO REFRESH
  ======================================================== */

  useAutoRefresh(load, 30);

  /* ========================================================
     WEBSOCKET
  ======================================================== */

  const handleDashboardSocketMessage = useCallback(
    (message: any) => {
      switch (message?.type) {
        case "dashboard_refresh":
        case "patient_registered":
        case "admission_created":
        case "lab_completed":
        case "invoice_paid":
          load();
          break;

        default:
          break;
      }
    },
    [load]
  );

useDashboardSocket(handleDashboardSocketMessage);

  /* ========================================================
     RETURN
  ======================================================== */

  return {
    data,
    loading,
    error,
    reload: load,
  };
}