export interface NutritionDiagnosis {
  id: number;

  assessment: number;

  pes_statement: string;
  nutrition_problem: string;
  etiology: string;
  signs_symptoms: string;

  created_at: string;
}

export interface NutritionDiagnosisFormData {
  assessment: number | "";

  pes_statement: string;
  nutrition_problem: string;
  etiology: string;
  signs_symptoms: string;
}