export interface NutritionMonitoring {
  id: number;

  intervention: number;

  monitoring_date: string;

  weight: number | null;
  intake_percent: number | null;

  tolerance: string;
  outcome: string;

  next_review: string | null;
}

export interface NutritionMonitoringFormData {
  intervention: number | "";

  weight: number | "";
  intake_percent: number | "";

  tolerance: string;
  outcome: string;

  next_review: string;
}