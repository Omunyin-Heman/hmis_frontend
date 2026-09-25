export interface NutritionKitchenProduction {
  id: number;

  meal_date: string;
  meal_time: string;

  generated_at: string;
  generated_by: number | null;
}

export interface NutritionKitchenProductionFormData {
  meal_date: string;
  meal_time: string;
}