export interface LabOrderItem {
  id: number;
  test_detail?: {
    name?: string | null;
    category?: string | null;
    specimen_type?: string | null;
  } | null;
  test?: {
    name?: string | null;
  } | null;
}

export interface LabOrderDetail {
  id: number;
  status: string;
  priority: string;
  patient_name?: string | null;
  ordered_by_name?: string | null;
  created_at?: string | null;
  encounter?: number;
  items?: LabOrderItem[];
  result_data?: Record<string, unknown> | null;
}
