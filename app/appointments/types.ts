/* ==========================================================
   APPOINTMENT TYPES
========================================================== */

export type AppointmentStatus =
  | "scheduled"
  | "confirmed"
  | "checked_in"
  | "waiting"
  | "consulting"
  | "completed"
  | "cancelled"
  | "no_show"
  | "rescheduled";

export type AppointmentPriority =
  | "routine"
  | "urgent"
  | "emergency";

export type AppointmentType =
  | "consultation"
  | "follow_up"
  | "review"
  | "procedure"
  | "telemedicine"
  | "vaccination"
  | "laboratory"
  | "radiology"
  | "physiotherapy";

export type AppointmentSource =
  | "walk_in"
  | "online"
  | "referral"
  | "emergency";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "waived"
  | "insurance";

/* ==========================================================
   APPOINTMENT
========================================================== */

export interface Appointment {

  id: number;

  patient: number;

  patient_name: string | null;

  provider: number | null;

  provider_name: string | null;

  department: number | null;

  department_name: string | null;

  encounter_id: number | null;

  appointment_type: AppointmentType;

  appointment_date: string;

  appointment_time: string;

  duration: number;

  clinic_room: string;

  visit_number: number;

  source: AppointmentSource;

  reason: string;

  priority: AppointmentPriority;

  status: AppointmentStatus;

  queue_number: number | null;

  payment_status: PaymentStatus;

  predicted_no_show: boolean;

  reminder_sent: boolean;

  cancel_reason: string;

  reschedule_reason: string;

  checked_in_at: string | null;

  consultation_started_at: string | null;

  completed_at: string | null;

  created_by: number | null;

  created_at: string;

  updated_at: string;
}

/* ==========================================================
   DOCTOR SCHEDULE
========================================================== */

export interface DoctorSchedule {

  id: number;

  doctor: number;

  doctor_name: string;

  day: string;

  start_time: string;

  end_time: string;

  is_available: boolean;
}

/* ==========================================================
   APPOINTMENT NOTE
========================================================== */

export interface AppointmentNote {

  id: number;

  appointment: number;

  author: number | null;

  author_name: string;

  note: string;

  created_at: string;
}

/* ==========================================================
   APPOINTMENT REMINDER
========================================================== */

export interface AppointmentReminder {

  id: number;

  appointment: number;

  sent: boolean;

  reminder_time: string;

  created_at: string;
}

/* ==========================================================
   DASHBOARD SUMMARY
========================================================== */

export interface AppointmentStatistics {

  total: number;

  scheduled: number;

  confirmed: number;

  checked_in: number;

  waiting: number;

  consulting: number;

  completed: number;

  cancelled: number;

  no_show: number;

  rescheduled: number;
}
