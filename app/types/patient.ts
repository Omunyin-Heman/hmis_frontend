export interface Patient {
  id: number;

  patient_number?: string;

  first_name: string;
  middle_name?: string;
  last_name: string;

  gender: string;
  date_of_birth: string;

  age?: number;

  phone?: string;
  alternative_phone?: string;
  email?: string;

  national_id?: string;
  passport_number?: string;

  address?: string;
  county?: string;
  sub_county?: string;
  ward?: string;
  village?: string;

  marital_status?: string;
  occupation?: string;
  religion?: string;
  nationality?: string;

  blood_group?: string;
  rhesus_factor?: string;

  insurance_provider?: string;
  insurance_number?: string;

  allergies?: string[];

  next_of_kin?: string;
  next_of_kin_relationship?: string;
  next_of_kin_phone?: string;

  photo?: string;

  created_at?: string;
  updated_at?: string;

  clinical_alerts?: PatientClinicalAlert[];
  alerts?: string[];
}

export interface PatientClinicalAlert {
  id: number;
  severity: "HIGH" | "MEDIUM" | "LOW";
  title: string;
  message: string;
  created_at?: string;
}


export interface PatientVitalSummary {
  systolic_bp?: number | string | null;
  diastolic_bp?: number | string | null;
  pulse?: number | string | null;
  temperature?: number | string | null;
  oxygen_saturation?: number | string | null;
  bmi?: number | string | null;
}