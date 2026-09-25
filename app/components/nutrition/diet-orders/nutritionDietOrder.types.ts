export interface NutritionDietOrder {
  id: number;

  admission: number;
  intervention: number | null;
  ordered_by: number | null;

  diet_name: string;
  texture: string;
  fluid_consistency: string;

  calories: number | null;
  protein: number | null;

  restrictions: string;
  allergies: string;

  status: "ACTIVE" | "ON_HOLD" | "STOPPED" | "COMPLETED";

  created_at: string;
}

export interface NutritionDietOrderFormData {
  admission: number | "";
  intervention: number | "";

  diet_name: string;
  texture: string;
  fluid_consistency: string;

  calories: number | "";
  protein: number | "";

  restrictions: string;
  allergies: string;

  status: "ACTIVE" | "ON_HOLD" | "STOPPED" | "COMPLETED";
}