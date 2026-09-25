export interface DashboardStatistics {
  total_patients: number;
  patients_today: number;
  active_admissions: number;
  encounters_today: number;

  pending_lab_orders: number;
  pending_radiology_orders: number;
  pending_prescriptions: number;

  today_revenue: number;

  pending_claims: number;

  ai_alerts: number;
}

export interface TrendPoint {
  label: string;
  value: number;
}

export interface DashboardCharts {
  patient_trends: TrendPoint[];
  admission_trends: TrendPoint[];
  revenue_trends: TrendPoint[];
  laboratory_workload: TrendPoint[];
  radiology_workload: TrendPoint[];
}

export interface DashboardActivity {
  activity: string;
  patient: string;
  module: string;
  time: string;
}

export interface DashboardAlert {
  title: string;
  message: string;
  level: "low" | "medium" | "high";
}

export interface DashboardNotification {
  title: string;
  message: string;
}

export interface DashboardResponse {
  statistics: DashboardStatistics;
  charts: DashboardCharts;
  activities: DashboardActivity[];
  alerts: DashboardAlert[];
  notifications: DashboardNotification[];
}