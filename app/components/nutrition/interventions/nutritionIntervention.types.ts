export interface NutritionIntervention {
  id: number;

  diagnosis: number;

  intervention_type: string;
  diet_order: string;

  calorie_goal: number | null;
  protein_goal: number | null;
  fluid_goal: number | null;

  supplements: string;
  education: string;

  created_at: string;
}

export interface NutritionInterventionFormData {
  diagnosis: number | "";

  intervention_type: string;
  diet_order: string;

  calorie_goal: number | "";
  protein_goal: number | "";
  fluid_goal: number | "";

  supplements: string;
  education: string;
}