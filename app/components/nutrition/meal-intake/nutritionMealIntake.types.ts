export interface NutritionMealIntake {
  id: number;

  ticket: number;
  nurse: number | null;

  intake: "0" | "25" | "50" | "75" | "100";

  remarks: string;
  recorded_at: string;
}

export interface NutritionMealIntakeFormData {
  ticket: number | "";

  intake: "0" | "25" | "50" | "75" | "100";

  remarks: string;
}
