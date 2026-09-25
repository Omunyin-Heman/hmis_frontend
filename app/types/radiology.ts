export type WorklistPriority =
  | "Routine"
  | "Urgent"
  | "STAT";

export type WorklistStatus =
  | "Waiting"
  | "Scheduled"
  | "In Progress"
  | "Completed"
  | "Reported"
  | "Cancelled";

export type ImagingModality =
  | "X-Ray"
  | "CT"
  | "MRI"
  | "Ultrasound"
  | "Mammography"
  | "DEXA"
  | "Fluoroscopy"
  | "Nuclear Medicine";

export interface RadiologyStudy {
  id: number;
  accessionNumber: string;
  mrn: string;
  patientName: string;
  age: number;
  sex: "Male" | "Female";

  modality: ImagingModality;

  examination: string;
  clinicalIndication: string;

  department: string;
  requestingClinician: string;

  priority: WorklistPriority;
  status: WorklistStatus;

  appointmentDate: string;
  appointmentTime: string;
}