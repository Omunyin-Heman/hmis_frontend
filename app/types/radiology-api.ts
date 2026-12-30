export type RadiologyPriority =
  | "Routine"
  | "Urgent"
  | "STAT";

export type RadiologyOrderStatus =
  | "Ordered"
  | "Scheduled"
  | "In Progress"
  | "Completed"
  | "Reported"
  | "Verified"
  | "Cancelled";

export type RadiologyReportStatus =
  | "Draft"
  | "Final"
  | "Verified";

export interface RadiologyStudyType {
  id: number;
  name: string;
  modality: string;
  description?: string;
  active?: boolean;
}

export interface RadiologyReport {
  id: number;
  order: number;
  findings: string;
  impression: string;
  recommendation: string;
  status: RadiologyReportStatus;
  radiologist?: number | null;
  radiologist_name?: string | null;
  reported_at?: string | null;
  verified_at?: string | null;
}

export interface RadiologyImage {
  id: number;
  order: number;
  image: string;
  description?: string;
  uploaded_by?: number | null;
  uploaded_at?: string;
}

export interface RadiologyOrder {
  id: number;
  patient: number;
  encounter: number | null;
  study_type: number;
  study_name?: string;
  patient_name?: string;
  patient_date_of_birth?: string | null;
  patient_gender?: string | null;
  clinical_indication: string;
  priority: RadiologyPriority;
  status: RadiologyOrderStatus;
  ordered_by?: number | null;
  scheduled_date?: string | null;
  performed_date?: string | null;
  dicom_study_instance_uid?: string | null;
  created_at?: string;
  report?: RadiologyReport | null;
  images?: RadiologyImage[];
}
