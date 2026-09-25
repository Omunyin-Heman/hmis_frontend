export interface CurrentMedication {

    id: number;

    drug: string;

    strength: string;

    dose: string;

    unit: string;

    frequency: string;

    duration: number;

    quantity: number;

    route: string;

    status: "ACTIVE" | "STOPPED" | "COMPLETED";

    prescribed_at: string;

}