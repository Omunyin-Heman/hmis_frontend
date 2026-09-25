export interface NutritionAssessment {
  id: number;

  admission: number;
  dietitian: number | null;

  assessment_date: string;

  weight: number | null;
  height: number | null;
  bmi: number | null;
  muac: number | null;

  appetite: string;
  swallowing: string;

  gastrointestinal: string;
  biochemical: string;
  clinical: string;
  dietary: string;
  environmental: string;

  dietitian_name?: string | null;
}

export interface NutritionAssessmentFormData {
  admission: number | "";
  weight: number | "";
  height: number | "";
  muac: number | "";

  appetite: string;
  swallowing: string;

  gastrointestinal: string;
  biochemical: string;
  clinical: string;
  dietary: string;
  environmental: string;
}