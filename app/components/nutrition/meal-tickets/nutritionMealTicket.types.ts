export interface NutritionMealTicket {
  id: number;

  production: number;
  admission: number;
  diet_order: number;
  ward: number;
  room: number;
  bed: number;

  status: "PENDING" | "PREPARED" | "DELIVERED" | "SERVED";

  prepared_at: string | null;
  delivered_at: string | null;
  served_at: string | null;
}

export interface NutritionMealTicketFormData {
  production: number | "";
  admission: number | "";
  diet_order: number | "";
  ward: number | "";
  room: number | "";
  bed: number | "";

  status: "PENDING" | "PREPARED" | "DELIVERED" | "SERVED";
}