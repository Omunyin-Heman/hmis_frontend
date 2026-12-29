export interface CurrentMedication {

    id: number;

    drug: string;

    strength: string;

    dose: string;

    unit: string;

    frequency: string;

    duration_days: number;

    quantity: number;

    route: string;

    status: "PENDING_PHARMACY" | "PARTIALLY_DISPENSED" | "DISPENSED" | "CANCELLED";

    prescribed_at: string;

}