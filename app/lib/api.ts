const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000/api/v1";

interface RefreshResponse {
  access: string;
}

interface LoginResponse {
  access: string;
  refresh: string;
  user?: any;
}

/* ==========================================================
   API URL BUILDER
========================================================== */

function buildApiUrl(url: string): string {
  /*
   * If the caller already gives us a complete URL,
   * don't modify it.
   */

  if (
    url.startsWith("http://") ||
    url.startsWith("https://")
  ) {
    return url;
  }

  /*
   * Make sure we don't create:
   *
   * /api/v1//dashboard/
   */

  const cleanApi = API.replace(/\/+$/, "");

  const cleanUrl = url.startsWith("/")
    ? url
    : `/${url}`;

  return `${cleanApi}${cleanUrl}`;
}

/* ==========================================================
   AUTH TOKEN
========================================================== */

function getAccessToken(): string | null {
  /*
   * Support both names temporarily so existing
   * login/session code doesn't break.
   */

  return (
    localStorage.getItem("access_token") ||
    localStorage.getItem("access") ||
    null
  );
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh =
    localStorage.getItem("refresh_token") ||
    localStorage.getItem("refresh");

  if (!refresh) {
    console.warn("No refresh token found.");
    return null;
  }

  try {
    const response = await fetch(
      buildApiUrl("/core/auth/refresh/"),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refresh,
        }),
      }
    );

    const text = await response.text();

    if (!response.ok) {
      console.error(
        "Refresh token failed:",
        text || `HTTP ${response.status}`
      );

      return null;
    }

    if (!text.trim()) {
      console.error(
        "Refresh endpoint returned an empty response."
      );

      return null;
    }

    let result: RefreshResponse;

    try {
      result = JSON.parse(text);
    } catch {
      console.error(
        "Refresh endpoint returned invalid JSON:",
        text
      );

      return null;
    }

    if (!result?.access) {
      console.error(
        "Refresh response does not contain an access token:",
        result
      );

      return null;
    }

    /*
     * Store the new access token using both
     * names while the application is being migrated.
     */

    localStorage.setItem(
      "access_token",
      result.access
    );

    localStorage.setItem(
      "access",
      result.access
    );

    console.log(
      "✅ Access token refreshed successfully."
    );

    return result.access;
  } catch (error) {
    console.error(
      "Unable to refresh access token:",
      error
    );

    return null;
  }
}
/* ==========================================================
   AUTHENTICATED FETCH
========================================================== */

export async function fetchWithAuth(
  url: string,
  options: RequestInit = {}
) {
  let token = getAccessToken();

  const makeRequest = async (
    accessToken: string | null
  ) => {
    const headers = new Headers(
      options.headers
    );

    /*
     * JSON content type
     */
    if (
      options.body &&
      !(options.body instanceof FormData) &&
      !headers.has("Content-Type")
    ) {
      headers.set(
        "Content-Type",
        "application/json"
      );
    }

    /*
     * Authorization
     */
    if (accessToken) {
      headers.set(
        "Authorization",
        `Bearer ${accessToken}`
      );
    } else {
      headers.delete("Authorization");
    }

    return fetch(
      buildApiUrl(url),
      {
        ...options,
        headers,
      }
    );
  };

  /*
   * ========================================================
   * FIRST REQUEST
   * ========================================================
   */

  let response = await makeRequest(token);

  /*
   * ========================================================
   * ACCESS TOKEN EXPIRED
   * ========================================================
   *
   * Try refreshing the access token once.
   */

  if (response.status === 401) {
    console.warn(
      "Access token expired. Attempting refresh..."
    );

    const newToken =
      await refreshAccessToken();

    /*
     * Refresh failed
     */
    if (!newToken) {
      console.error(
        "Authentication failed. Refresh token is invalid or expired."
      );

      localStorage.removeItem(
        "access_token"
      );

      localStorage.removeItem("access");

      localStorage.removeItem(
        "refresh_token"
      );

      localStorage.removeItem("refresh");

      /*
       * Do NOT automatically redirect from here.
       *
       * Let the application decide whether the user
       * should be sent to /login.
       */
      throw new Error(
        "Your session has expired. Please log in again."
      );
    }

    /*
     * Retry original request with fresh token
     */
    token = newToken;

    response = await makeRequest(token);
  }

  /*
   * ========================================================
   * 204 NO CONTENT
   * ========================================================
   */

  if (response.status === 204) {
    return null;
  }

  /*
   * ========================================================
   * READ RESPONSE BODY ONCE
   * ========================================================
   */

  const text = await response.text();

  /*
   * ========================================================
   * HTTP ERROR
   * ========================================================
   */

  if (!response.ok) {
    throw new Error(
      text ||
        `Request failed with status ${response.status}`
    );
  }

  /*
   * ========================================================
   * EMPTY RESPONSE
   * ========================================================
   */

  if (!text.trim()) {
    return null;
  }

  /*
   * ========================================================
   * JSON RESPONSE
   * ========================================================
   */

  try {
    return JSON.parse(text);
  } catch {
    /*
     * Plain text response
     */
    return text;
  }
}

/* ==========================================================
   AUTH
========================================================== */

export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {
  const response = await fetch(
    buildApiUrl("/core/auth/login/"),
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        email,
        password,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      await response.text()
    );
  }

  const result =
    await response.json();


  /*
   * Keep token naming consistent.
   */

  if (result?.access) {
    localStorage.setItem(
      "access_token",
      result.access
    );

    /*
     * Keep this for existing code that
     * may still read "access".
     */

    localStorage.setItem(
      "access",
      result.access
    );
  }

  if (result?.refresh) {
    localStorage.setItem(
      "refresh_token",
      result.refresh
    );

    localStorage.setItem(
      "refresh",
      result.refresh
    );
  }

  return result;
}

/* =====================================
   PATIENTS
===================================== */

export const getPatients = () =>
  fetchWithAuth("/patients/");

export const getPatient = (id: number) =>
  fetchWithAuth(`/patients/${id}/`);

export const createPatient = (data: any) =>
  fetchWithAuth("/patients/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updatePatient = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/patients/${id}/`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

/* =====================================
   ENCOUNTERS
===================================== */

export const getEncounters = () =>
  fetchWithAuth("/clinical/encounters/");

export const getEncounter = (id: number) =>
  fetchWithAuth(`/clinical/encounters/${id}/`);

export const createEncounter = (data: any) =>
  fetchWithAuth("/clinical/encounters/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const closeEncounter = (id: number) =>
  fetchWithAuth(`/clinical/encounters/${id}/close/`, {
    method: "POST",
  });

/* =====================================
   INPATIENT / ADMISSIONS
===================================== */

export interface AdmissionRequestData {
  encounter: number;
  admission_type: "EMERGENCY" | "ELECTIVE" | "TRANSFER" | "OBSERVATION";
  clinical_indication: string;
  admission_diagnosis: number;
  nursing_instructions?: string;
  precautions?: string;
  notes?: string;
}

export interface AdmissionReviewData {
  decision: "APPROVE" | "REJECT";
  review_notes?: string;
}

export const getAdmissions = () =>
  fetchWithAuth("/clinical/admissions/");

export const getAdmission = (id: number) =>
  fetchWithAuth(`/clinical/admissions/${id}/`);

export const createAdmissionRequest = (data: AdmissionRequestData) =>
  fetchWithAuth("/clinical/admit/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const reviewAdmission = (id: number, data: AdmissionReviewData) =>
  fetchWithAuth(`/clinical/admissions/${id}/review/`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const allocateAdmissionBed = (admissionId: number, bedId: number) =>
  fetchWithAuth(`/clinical/admissions/${admissionId}/allocate-bed/`, {
    method: "POST",
    body: JSON.stringify({ bed: bedId }),
  });

export const confirmAdmissionPlacement = (admissionId: number) =>
  fetchWithAuth(`/clinical/admissions/${admissionId}/confirm-placement/`, {
    method: "POST",
  });

export const getAdmissionBedHistory = (admissionId: number) =>
  fetchWithAuth(`/clinical/admissions/${admissionId}/bed-history/`);

export const transferPatientBed = (
  admissionId: number,
  bedId: number,
  reason?: string
) =>
  fetchWithAuth("/clinical/transfer-bed/", {
    method: "POST",
    body: JSON.stringify({
      admission: admissionId,
      bed: bedId,
      ...(reason ? { reason } : {}),
    }),
  });

export const confirmBedTransfer = (
  admissionId: number,
  assignmentId: number
) =>
  fetchWithAuth(`/clinical/admissions/${admissionId}/confirm-transfer/`, {
    method: "POST",
    body: JSON.stringify({ assignment: assignmentId }),
  });

export const dischargePatient = (encounterId: number) =>
  fetchWithAuth("/clinical/discharge/", {
    method: "POST",
    body: JSON.stringify({ encounter: encounterId }),
  });

/* =====================================
   DISCHARGE MANAGEMENT
===================================== */

export interface DischargePlanData {
  admission: number;
  expected_discharge_date: string;
  destination?: "HOME" | "TRANSFER" | "REHAB" | "NURSING_HOME" | "HOSPICE" | "OTHER";
  transport_required?: boolean;
  caregiver_name?: string;
  caregiver_phone?: string;
  home_support_required?: boolean;
  notes?: string;
}

export interface DischargeChecklistData {
  plan: number;
  item: string;
  completed?: boolean;
  remarks?: string;
}

export interface DischargeBarrierData {
  plan: number;
  description: string;
  resolved?: boolean;
}

export interface MedicationReconciliationData {
  admission: number;
  notes?: string;
}

export interface MedicationChangeData {
  reconciliation: number;
  medication_name: string;
  home_dose?: string;
  inpatient_dose?: string;
  discharge_dose?: string;
  action: "CONTINUE" | "STOP" | "CHANGE_DOSE" | "NEW";
  reason?: string;
}

export const getDischargePlans = () =>
  fetchWithAuth("/clinical/discharge-plans/");

export const createDischargePlan = (data: DischargePlanData) =>
  fetchWithAuth("/clinical/discharge-plans/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateDischargePlan = (
  id: number,
  data: Partial<DischargePlanData>
) =>
  fetchWithAuth(`/clinical/discharge-plans/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const markDischargePlanReady = (id: number) =>
  fetchWithAuth(`/clinical/discharge-plans/${id}/mark-ready/`, {
    method: "POST",
  });

export const getDischargeChecklists = () =>
  fetchWithAuth("/clinical/discharge-checklists/");

export const updateDischargeChecklist = (
  id: number,
  data: Partial<Pick<DischargeChecklistData, "completed" | "remarks">>
) =>
  fetchWithAuth(`/clinical/discharge-checklists/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const getDischargeBarriers = () =>
  fetchWithAuth("/clinical/discharge-barriers/");

export const createDischargeBarrier = (data: DischargeBarrierData) =>
  fetchWithAuth("/clinical/discharge-barriers/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateDischargeBarrier = (
  id: number,
  data: Partial<Pick<DischargeBarrierData, "description" | "resolved">>
) =>
  fetchWithAuth(`/clinical/discharge-barriers/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const getMedicationReconciliations = () =>
  fetchWithAuth("/clinical/medication-reconciliation/");

export const updateMedicationReconciliation = (
  id: number,
  data: Partial<Pick<MedicationReconciliationData, "notes">>
) =>
  fetchWithAuth(`/clinical/medication-reconciliation/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const completeMedicationReconciliation = (id: number) =>
  fetchWithAuth(`/clinical/medication-reconciliation/${id}/complete/`, {
    method: "POST",
  });

export const approveMedicationReconciliation = (id: number) =>
  fetchWithAuth(`/clinical/medication-reconciliation/${id}/approve/`, {
    method: "POST",
  });

export const getMedicationChanges = () =>
  fetchWithAuth("/clinical/medication-changes/");

export const createMedicationChange = (data: MedicationChangeData) =>
  fetchWithAuth("/clinical/medication-changes/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateMedicationChange = (
  id: number,
  data: Partial<MedicationChangeData>
) =>
  fetchWithAuth(`/clinical/medication-changes/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
/* =====================================
   WARD / BED MANAGEMENT
===================================== */

export const getWards = () =>
  fetchWithAuth("/clinical/wards/");

export const getRooms = () =>
  fetchWithAuth("/clinical/rooms/");

export const getBeds = () =>
  fetchWithAuth("/clinical/beds/");

export const getAvailableBeds = (wardId?: number, roomId?: number) => {
  const params = new URLSearchParams();

  if (wardId) params.set("ward", String(wardId));
  if (roomId) params.set("room", String(roomId));

  const query = params.toString();

  return fetchWithAuth(
    `/clinical/beds/available/${query ? `?${query}` : ""}`
  );
};

export const createWard = (data: Record<string, unknown>) =>
  fetchWithAuth("/clinical/wards/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateWard = (id: number, data: Record<string, unknown>) =>
  fetchWithAuth(`/clinical/wards/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const createRoom = (data: Record<string, unknown>) =>
  fetchWithAuth("/clinical/rooms/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateRoom = (id: number, data: Record<string, unknown>) =>
  fetchWithAuth(`/clinical/rooms/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const createBed = (data: Record<string, unknown>) =>
  fetchWithAuth("/clinical/beds/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateBed = (id: number, data: Record<string, unknown>) =>
  fetchWithAuth(`/clinical/beds/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const getWardOccupancyDashboard = () =>
  fetchWithAuth("/clinical/dashboard/ward-occupancy/");
/* =====================================
   NUTRITION
===================================== */

export interface NutritionDashboardData {
  assessments: number;
  underweight: number;
  overweight: number;
  reviews_due: number;
}

export const getNutritionDashboard = () =>
  fetchWithAuth("/clinical/nutrition/dashboard/");

// Assessments

export const getNutritionAssessments = () =>
  fetchWithAuth("/clinical/nutrition-assessments/");

export const getNutritionAssessment = (id: number) =>
  fetchWithAuth(
    `/clinical/nutrition-assessments/${id}/`
  );

export const createNutritionAssessment = (data: any) =>
  fetchWithAuth("/clinical/nutrition-assessments/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateNutritionAssessment = (
  id: number,
  data: any
) =>
  fetchWithAuth(
    `/clinical/nutrition-assessments/${id}/`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );

// Diagnoses

export const getNutritionDiagnoses = () =>
  fetchWithAuth("/clinical/nutrition-diagnoses/");

export const createNutritionDiagnosis = (data: any) =>
  fetchWithAuth("/clinical/nutrition-diagnoses/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateNutritionDiagnosis = (
  id: number,
  data: any
) =>
  fetchWithAuth(
    `/clinical/nutrition-diagnoses/${id}/`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );

// Interventions

export const getNutritionInterventions = () =>
  fetchWithAuth("/clinical/nutrition-interventions/");

export const createNutritionIntervention = (
  data: any
) =>
  fetchWithAuth(
    "/clinical/nutrition-interventions/",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

export const updateNutritionIntervention = (
  id: number,
  data: any
) =>
  fetchWithAuth(
    `/clinical/nutrition-interventions/${id}/`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );

// Monitoring

export const getNutritionMonitoring = () =>
  fetchWithAuth("/clinical/nutrition-monitoring/");

export const createNutritionMonitoring = (
  data: any
) =>
  fetchWithAuth(
    "/clinical/nutrition-monitoring/",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

export const updateNutritionMonitoring = (
  id: number,
  data: any
) =>
  fetchWithAuth(
    `/clinical/nutrition-monitoring/${id}/`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );

// Diet Orders

export const getDietOrders = () =>
  fetchWithAuth("/clinical/diet-orders/");

export const getDietOrder = (id: number) =>
  fetchWithAuth(`/clinical/diet-orders/${id}/`);

export const createDietOrder = (data: any) =>
  fetchWithAuth("/clinical/diet-orders/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateDietOrder = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/clinical/diet-orders/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

// Kitchen Production

export const getKitchenProduction = () =>
  fetchWithAuth("/clinical/kitchen-production/");

export const createKitchenProduction = (
  data: any
) =>
  fetchWithAuth(
    "/clinical/kitchen-production/",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

export const generateKitchenProductionTickets = (id: number) =>
  fetchWithAuth(`/clinical/kitchen-production/${id}/generate-tickets/`, {
    method: "POST",
  });

// Meal Tickets

export const getMealTickets = () =>
  fetchWithAuth("/clinical/meal-tickets/");

export const createMealTicket = (data: any) =>
  fetchWithAuth("/clinical/meal-tickets/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const prepareMealTicket = (id: number) =>
  fetchWithAuth(`/clinical/meal-tickets/${id}/prepare/`, {
    method: "POST",
  });

export const deliverMealTicket = (id: number) =>
  fetchWithAuth(`/clinical/meal-tickets/${id}/deliver/`, {
    method: "POST",
  });

export const serveMealTicket = (id: number) =>
  fetchWithAuth(`/clinical/meal-tickets/${id}/serve/`, {
    method: "POST",
  });

// Meal Intake

export const getMealIntake = () =>
  fetchWithAuth("/clinical/meal-intake/");

export const createMealIntake = (data: any) =>
  fetchWithAuth("/clinical/meal-intake/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateMealIntake = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/clinical/meal-intake/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

/* =====================================
   TRIAGE / VITALS
===================================== */

export const getVitals = (
  encounterId: number
) =>
  fetchWithAuth(
    `/clinical/vitals/${encounterId}/`
  );

export const createVital = (data: any) =>
  fetchWithAuth("/clinical/vitals/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const createNursingAssessment = (data: any) =>
  fetchWithAuth("/clinical/nursing-assessments/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getNursingAssessment = (encounterId: number) =>
  fetchWithAuth(
    `/clinical/nursing-assessments/encounter/${encounterId}/`
  );

export const updateNursingAssessment = (
  encounterId: number,
  data: any
) =>
  fetchWithAuth(
    `/clinical/nursing-assessments/encounter/${encounterId}/`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );

export interface ActiveDoctor {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  display_name: string;
}

export const getActiveDoctors = (): Promise<ActiveDoctor[]> =>
  fetchWithAuth("/clinical/active-doctors/");

export const assignEncounterDoctor = (
  encounterId: number,
  doctorId: number
) =>
  fetchWithAuth(`/clinical/encounters/${encounterId}/assign-doctor/`, {
    method: "POST",
    body: JSON.stringify({ doctor_id: doctorId }),
  });

export const getPatientVitalsChart = (
  patientId: number
) =>
  fetchWithAuth(
    `/clinical/patients/${patientId}/vitals-chart/`
  );

/* =====================================
   CLINICAL NOTES
===================================== */

export const getClinicalNotes = (
  encounterId: number
) =>
  fetchWithAuth(
    `/clinical/clinical-notes/?encounter=${encounterId}`
  );

export const createClinicalNote = (data: {
  encounter: number;
  note: string;
}) =>
  fetchWithAuth("/clinical/clinical-notes/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateClinicalNote = (
  id: number,
  data: {
    note: string;
  }
) =>
  fetchWithAuth(`/clinical/clinical-notes/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

/* =====================================
   DIAGNOSIS
===================================== */

export const createDiagnosis = (
  data: any
) =>
  fetchWithAuth("/clinical/diagnosis/", {
    method: "POST",
    body: JSON.stringify(data),
  });

/* =====================================
   TREATMENT
===================================== */

export const createTreatment = (
  data: any
) =>
  fetchWithAuth("/clinical/treatments/", {
    method: "POST",
    body: JSON.stringify(data),
  });

  export const getPatientTreatments = (
    patientId: number
  ) =>
    fetchWithAuth(
      `/clinical/patients/${patientId}/treatments/`
    );

/* =====================================
   LABORATORY
===================================== */

// ===============================
// LAB TESTS
// ===============================

export const getLabTests = () =>
  fetchWithAuth("/laboratory/tests/");

export const getLabTest = (id: number) =>
  fetchWithAuth(`/laboratory/tests/${id}/`);

// ===============================
// LAB ORDERS
// ===============================

export const getLabOrders = (
  encounterId?: number
) =>
  fetchWithAuth(
    encounterId
      ? `/laboratory/orders/?encounter=${encounterId}`
      : "/laboratory/orders/"
  );

export const getLabOrder = (id: number) =>
  fetchWithAuth(`/laboratory/orders/${id}/`);

export const createLabOrder = (
  data: any
) =>
  fetchWithAuth("/laboratory/orders/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateLabOrder = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/laboratory/orders/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteLabOrder = (id: number) =>
  fetchWithAuth(`/laboratory/orders/${id}/`, {
    method: "DELETE",
  });

// ===============================
// SAMPLE COLLECTION
// ===============================

export const getSamples = () =>
  fetchWithAuth("/laboratory/samples/");

export const getSample = (id: number) =>
  fetchWithAuth(`/laboratory/samples/${id}/`);

export const createSample = (
  data: any
) =>
  fetchWithAuth("/laboratory/samples/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateSample = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/laboratory/samples/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

// ===============================
// LAB RESULTS
// ===============================

export const getLabResults = () =>
  fetchWithAuth("/laboratory/results/");

export const getLabResult = (id: number) =>
  fetchWithAuth(`/laboratory/results/${id}/`);

export const createLabResult = (
  data: any
) =>
  fetchWithAuth("/laboratory/results/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateLabResult = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/laboratory/results/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const verifyLabResult = (
  id: number
) =>
  fetchWithAuth(
    `/laboratory/results/${id}/verify/`,
    {
      method: "PATCH",
    }
  );

// ===============================
// DASHBOARD HELPERS
// ===============================

export const getPendingLabOrders = () =>
  fetchWithAuth(
    "/laboratory/orders/?status=pending"
  );

export const getCollectedSamples = () =>
  fetchWithAuth(
    "/laboratory/orders/?status=collected"
  );

export const getProcessingLabOrders = () =>
  fetchWithAuth(
    "/laboratory/orders/?status=processing"
  );

export const getCompletedLabOrders = () =>
  fetchWithAuth(
    "/laboratory/orders/?status=completed"
  );

/* =====================================
   PHARMACY
===================================== */

export const getDrugs = () =>
  fetchWithAuth("/pharmacy/drugs/");

export const registerDrug = (data: {
  name: string;
  generic_name: string;
  strength: string;
  form: string;
  manufacturer: string;
  atc_code: string;
  is_formulary: boolean;
  requires_approval: boolean;
}) =>
  fetchWithAuth("/pharmacy/drugs/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const retireDrug = (drugId: number) =>
  fetchWithAuth("/pharmacy/drugs/", {
    method: "PATCH",
    body: JSON.stringify({ drug_id: drugId, is_active: false }),
  });

export const getPharmacyMappingInventoryItems = () =>
  fetchWithAuth("/pharmacy/inventory-items/");

export const getDrugMappings = () =>
  fetchWithAuth("/pharmacy/mappings/");

export const createDrugMapping = (data: {
  drug_id: number;
  inventory_item_id: number;
}) =>
  fetchWithAuth("/pharmacy/mappings/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const approveDrugMapping = (mappingId: number) =>
  fetchWithAuth("/pharmacy/mappings/" + mappingId + "/approve/", {
    method: "POST",
  });

export const deactivateDrugMapping = (mappingId: number) =>
  fetchWithAuth("/pharmacy/mappings/" + mappingId + "/deactivate/", {
    method: "POST",
  });

export const createPrescription = (
  data: any
) =>
  fetchWithAuth(
    "/pharmacy/prescriptions/",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

/* ===============================
   PHARMACY DISPENSING
=============================== */

export const getPharmacyQueue = () =>
  fetchWithAuth("/pharmacy/queue/");

export const getPharmacyStock = (
  search?: string
) =>
  fetchWithAuth(
    search?.trim()
      ? `/pharmacy/stock/?search=${encodeURIComponent(
          search.trim()
        )}`
      : "/pharmacy/stock/"
  );

export const getPharmacyHistory = () =>
  fetchWithAuth("/pharmacy/history/");

export type PharmacyDispensePayload = {
  inventory_item: number;
  location: number;
  quantity: number;
} & (
  | { treatment_id: number; prescription_id?: never }
  | { prescription_id: number; treatment_id?: never }
);

export const dispensePharmacyItem = (data: PharmacyDispensePayload) =>
  fetchWithAuth("/pharmacy/dispense/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export type PharmacyPrescriptionReviewPayload =
  | {
      decision: "APPROVED";
      inventory_item: number;
      is_substitution: boolean;
      substitution_reason?: string;
      notes?: string;
    }
  | {
      decision: "QUERY" | "REJECTED";
      notes: string;
    };

export const reviewPharmacyPrescription = (
  prescriptionId: number,
  data: PharmacyPrescriptionReviewPayload
) =>
  fetchWithAuth(`/pharmacy/prescriptions/${prescriptionId}/review/`, {
    method: "POST",
    body: JSON.stringify(data),
  });

/* =====================================
   FINANCE
===================================== */

export const getBills = () =>
  fetchWithAuth("/finance/bills/");

export const getPayments = () =>
  fetchWithAuth("/finance/payments/");

/* =====================================
   HUMAN RESOURCES
===================================== */

// ===============================
// DEPARTMENTS
// ===============================

export const getDepartments = () =>
  fetchWithAuth("/hr/departments/");

export const getDepartment = (id: number) =>
  fetchWithAuth(`/hr/departments/${id}/`);

export const createDepartment = (data: {
  name: string;
  description?: string | null;
}) =>
  fetchWithAuth("/hr/departments/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateDepartment = (
  id: number,
  data: {
    name?: string;
    description?: string | null;
  }
) =>
  fetchWithAuth(`/hr/departments/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteDepartment = (id: number) =>
  fetchWithAuth(`/hr/departments/${id}/`, {
    method: "DELETE",
  });


// ===============================
// SYSTEM USERS
// ===============================

export const getUsers = () =>
  fetchWithAuth("/core/users/");

export const getUser = (id: number) =>
  fetchWithAuth(`/core/users/${id}/`);

export const createUser = (data: any) =>
  fetchWithAuth("/core/users/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateUser = (id: number, data: any) =>
  fetchWithAuth(`/core/users/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

// ===============================
// STAFF
// ===============================

export const getStaff = () =>
  fetchWithAuth("/hr/staff/");

export const getStaffMember = (id: number) =>
  fetchWithAuth(`/hr/staff/${id}/`);

export const createStaff = (data: any) =>
  fetchWithAuth("/hr/staff/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateStaff = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/hr/staff/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });


// USER ACCESS RIGHTS

export const getAccessCatalogue = () =>
  fetchWithAuth("/core/access-catalogue/");

export const getUserAccessGrants = (userId: number) =>
  fetchWithAuth(`/core/users/${userId}/access-grants/`);

export const createUserAccessGrantsBulk = (
  userId: number,
  data: { module: string; actions: string[] }
) =>
  fetchWithAuth(`/core/users/${userId}/access-grants/bulk/`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const createUserAccessGrant = (
  userId: number,
  data: { module: string; action: string }
) =>
  fetchWithAuth(`/core/users/${userId}/access-grants/`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const deleteUserAccessGrant = (
  userId: number,
  grantId: number
) =>
  fetchWithAuth(
    `/core/users/${userId}/access-grants/${grantId}/`,
    { method: "DELETE" }
  );
export const deleteStaff = (id: number) =>
  fetchWithAuth(`/hr/staff/${id}/`, {
    method: "DELETE",
  });


// ===============================
// ATTENDANCE
// ===============================

export const getAttendance = () =>
  fetchWithAuth("/hr/attendance/");

export const getAttendanceRecord = (id: number) =>
  fetchWithAuth(`/hr/attendance/${id}/`);

export const createAttendance = (data: any) =>
  fetchWithAuth("/hr/attendance/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateAttendance = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/hr/attendance/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteAttendance = (id: number) =>
  fetchWithAuth(`/hr/attendance/${id}/`, {
    method: "DELETE",
  });


// ===============================
// LEAVE
// ===============================

export const getLeaves = () =>
  fetchWithAuth("/hr/leaves/");

export const getLeave = (id: number) =>
  fetchWithAuth(`/hr/leaves/${id}/`);

export const createLeave = (data: any) =>
  fetchWithAuth("/hr/leaves/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateLeave = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/hr/leaves/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteLeave = (id: number) =>
  fetchWithAuth(`/hr/leaves/${id}/`, {
    method: "DELETE",
  });


// ===============================
// SALARY STRUCTURES
// ===============================

export const getSalaryStructures = () =>
  fetchWithAuth("/hr/salary-structures/");

export const getSalaryStructure = (id: number) =>
  fetchWithAuth(`/hr/salary-structures/${id}/`);

export const createSalaryStructure = (data: any) =>
  fetchWithAuth("/hr/salary-structures/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateSalaryStructure = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/hr/salary-structures/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteSalaryStructure = (id: number) =>
  fetchWithAuth(`/hr/salary-structures/${id}/`, {
    method: "DELETE",
  });


// ===============================
// DEDUCTIONS
// ===============================

export const getDeductions = () =>
  fetchWithAuth("/hr/deductions/");

export const getDeduction = (id: number) =>
  fetchWithAuth(`/hr/deductions/${id}/`);

export const createDeduction = (data: any) =>
  fetchWithAuth("/hr/deductions/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateDeduction = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/hr/deductions/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteDeduction = (id: number) =>
  fetchWithAuth(`/hr/deductions/${id}/`, {
    method: "DELETE",
  });


// ===============================
// PAYSLIPS
// ===============================

export const getPayslips = () =>
  fetchWithAuth("/hr/payslips/");

export const getPayslip = (id: number) =>
  fetchWithAuth(`/hr/payslips/${id}/`);

export const createPayslip = (data: any) =>
  fetchWithAuth("/hr/payslips/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updatePayslip = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/hr/payslips/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deletePayslip = (id: number) =>
  fetchWithAuth(`/hr/payslips/${id}/`, {
    method: "DELETE",
  });

/* =====================================
   SUPPLY CHAIN
===================================== */

export const getInventory = () =>
  fetchWithAuth("/supply-chain/items/");

export const getInventoryItem = (id: number) =>
  fetchWithAuth(`/supply-chain/items/${id}/`);

export const createInventoryItem = (data: any) =>
  fetchWithAuth("/supply-chain/items/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateInventoryItem = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/supply-chain/items/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteInventoryItem = (id: number) =>
  fetchWithAuth(`/supply-chain/items/${id}/`, {
    method: "DELETE",
  });

export const getSuppliers = () =>
  fetchWithAuth("/supply-chain/suppliers/");

export const getSupplier = (id: number) =>
  fetchWithAuth(`/supply-chain/suppliers/${id}/`);

export const createSupplier = (data: any) =>
  fetchWithAuth("/supply-chain/suppliers/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateSupplier = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/supply-chain/suppliers/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const getPurchaseRequisitions = () =>
  fetchWithAuth("/supply-chain/requisitions/");

export const getPurchaseRequisition = (id: number) =>
  fetchWithAuth(`/supply-chain/requisitions/${id}/`);

export const createPurchaseRequisition = (data: any) =>
  fetchWithAuth("/supply-chain/requisitions/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const submitPurchaseRequisition = (id: number) =>
  fetchWithAuth(
    `/supply-chain/requisitions/${id}/submit/`,
    {
      method: "POST",
    }
  );

export const approvePurchaseRequisition = (
  id: number,
  items: Array<{
    requisition_item: number;
    quantity_approved: number;
  }>
) =>
  fetchWithAuth(
    `/supply-chain/requisitions/${id}/approve/`,
    {
      method: "POST",
      body: JSON.stringify({ items }),
    }
  );

export const convertPurchaseRequisition = (
  id: number,
  data: {
    order_no: string;
    supplier: number;
    items: Array<{
      requisition_item: number;
      quantity: number;
      unit_price: number;
    }>;
  }
) =>
  fetchWithAuth(
    `/supply-chain/requisitions/${id}/convert/`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

export const rejectPurchaseRequisition = (
  id: number,
  rejection_reason: string
) =>
  fetchWithAuth(
    `/supply-chain/requisitions/${id}/reject/`,
    {
      method: "POST",
      body: JSON.stringify({
        rejection_reason,
      }),
    }
  );

export const getPurchaseOrders = () =>
  fetchWithAuth("/supply-chain/orders/");

export const getPurchaseOrder = (id: number) =>
  fetchWithAuth(`/supply-chain/orders/${id}/`);

export const createPurchaseOrder = (data: any) =>
  fetchWithAuth("/supply-chain/orders/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updatePurchaseOrder = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/supply-chain/orders/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const approvePurchaseOrder = (id: number) =>
  fetchWithAuth(
    `/supply-chain/orders/${id}/approve/`,
    {
      method: "PATCH",
    }
  );

export const getStock = () =>
  fetchWithAuth("/supply-chain/stock/");

export const getStockValuation = () =>
  fetchWithAuth("/supply-chain/stock/valuation/");

export const getStoreLocations = () =>
  fetchWithAuth("/supply-chain/locations/");

export const getInventoryPrices = () =>
  fetchWithAuth("/supply-chain/prices/");

export const getInventoryPrice = (id: number) =>
  fetchWithAuth(`/supply-chain/prices/${id}/`);

export const createInventoryPrice = (data: any) =>
  fetchWithAuth("/supply-chain/prices/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateInventoryPrice = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/supply-chain/prices/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteInventoryPrice = (id: number) =>
  fetchWithAuth(`/supply-chain/prices/${id}/`, {
    method: "DELETE",
  });

export const getStockReceipts = () =>
  fetchWithAuth("/supply-chain/receipts/");

export const createStockReceipt = (data: any) =>
  fetchWithAuth("/supply-chain/receipts/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const verifyStockReceipt = (id: number) =>
  fetchWithAuth(
    `/supply-chain/receipts/${id}/verify/`,
    {
      method: "PATCH",
    }
  );

export const getStockIssues = () =>
  fetchWithAuth("/supply-chain/issues/");

export const createStockIssue = (data: any) =>
  fetchWithAuth("/supply-chain/issues/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getStockTransfers = () =>
  fetchWithAuth("/supply-chain/transfers/");

export const createStockTransfer = (data: any) =>
  fetchWithAuth("/supply-chain/transfers/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getStockLedger = () =>
  fetchWithAuth("/supply-chain/ledger/");
/* =====================================
   REPORTING
===================================== */

export const getDashboard = () =>
  fetchWithAuth(
    "/dashboard/"
  );

export const getAuditLogs = () =>
  fetchWithAuth(
    "/core/audit-logs/"
  );

export const getPatientTimeline = (
    patientId: number
) =>
    fetchWithAuth(
        `/clinical/patients/${patientId}/timeline/`
    );

/* =====================================
   RADIOLOGY
===================================== */

// ===============================
// STUDY TYPES
// ===============================

export const getRadiologyStudyTypes = () =>
  fetchWithAuth("/radiology/study-types/");

// ===============================
// RADIOLOGY ORDERS
// ===============================

export const getRadiologyOrders = (
  encounterId?: number
) =>
  fetchWithAuth(
    encounterId
      ? `/radiology/orders/?encounter=${encounterId}`
      : "/radiology/orders/"
  );

export const getRadiologyOrder = (id: number) =>
  fetchWithAuth(`/radiology/orders/${id}/`);

export const getOrthancRadiologyStudies = () =>
  fetchWithAuth(
    "/radiology/orders/orthanc-studies/"
  );

export const associateRadiologyDicomStudy = (
  orderId: number,
  studyInstanceUid: string
) =>
  fetchWithAuth(
    `/radiology/orders/${orderId}/associate-dicom/`,
    {
      method: "POST",
      body: JSON.stringify({
        study_instance_uid: studyInstanceUid,
      }),
    }
  );

export const createRadiologyOrder = (data: any) =>
  fetchWithAuth("/radiology/orders/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateRadiologyOrder = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/radiology/orders/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteRadiologyOrder = (id: number) =>
  fetchWithAuth(`/radiology/orders/${id}/`, {
    method: "DELETE",
  });

// ===============================
// RADIOLOGY REPORTS
// ===============================

export const getRadiologyReports = () =>
  fetchWithAuth("/radiology/reports/");

export const getRadiologyReport = (id: number) =>
  fetchWithAuth(`/radiology/reports/${id}/`);

export const createRadiologyReport = (data: any) =>
  fetchWithAuth("/radiology/reports/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateRadiologyReport = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/radiology/reports/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

// ===============================
// RADIOLOGY IMAGES
// ===============================

export const getRadiologyImages = (orderId?: number) =>
  fetchWithAuth(
    orderId
      ? `/radiology/images/?order=${orderId}`
      : "/radiology/images/"
  );

export const uploadRadiologyImage = (data: any) =>
  fetchWithAuth("/radiology/images/", {
    method: "POST",
    body: JSON.stringify(data),
  });

// ===============================
// DASHBOARD HELPERS
// ===============================

export const getPendingRadiologyOrders = () =>
  fetchWithAuth(
    "/radiology/orders/?status=Ordered"
  );

export const getCompletedRadiologyOrders = () =>
  fetchWithAuth(
    "/radiology/orders/?status=Completed"
  );

export const getVerifiedRadiologyReports = () =>
  fetchWithAuth(
    "/radiology/reports/?status=Verified"
  );

/* =====================================
   RADIOLOGY IMAGES
===================================== */

export const uploadRadiologyImages = async (
  formData: FormData
) => {
  const access = localStorage.getItem("access");

  const response = await fetch(
    `${API}/radiology/images/`,
    {
      method: "POST",
      headers: access
        ? {
            Authorization: `Bearer ${access}`,
          }
        : {},
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error(await response.text());
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const deleteRadiologyImage = (id: number) =>
  fetchWithAuth(`/radiology/images/${id}/`, {
    method: "DELETE",
  });

/* =====================================
   APPOINTMENTS
===================================== */

export const getAppointments = () =>
  fetchWithAuth("/appointments/appointments/");

export const getAppointment = (id: number) =>
  fetchWithAuth(`/appointments/appointments/${id}/`);

export const createAppointment = (data: any) =>
  fetchWithAuth("/appointments/appointments/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateAppointment = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/appointments/appointments/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteAppointment = (id: number) =>
  fetchWithAuth(`/appointments/appointments/${id}/`, {
    method: "DELETE",
  });

/* =====================================
   APPOINTMENT ACTIONS
===================================== */

export const checkInAppointment = (id: number) =>
  fetchWithAuth(
    `/appointments/appointments/${id}/check_in/`,
    {
      method: "POST",
    }
  );

export const startConsultation = (id: number) =>
  fetchWithAuth(
    `/appointments/appointments/${id}/start_consultation/`,
    {
      method: "POST",
    }
  );

export const completeAppointment = (id: number) =>
  fetchWithAuth(
    `/appointments/appointments/${id}/complete/`,
    {
      method: "POST",
    }
  );

/* =====================================
   DOCTOR SCHEDULES
===================================== */

export const getDoctorSchedules = () =>
  fetchWithAuth("/appointments/schedules/");

export const getDoctorSchedule = (id: number) =>
  fetchWithAuth(`/appointments/schedules/${id}/`);

export const createDoctorSchedule = (
  data: any
) =>
  fetchWithAuth("/appointments/schedules/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateDoctorSchedule = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/appointments/schedules/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteDoctorSchedule = (
  id: number
) =>
  fetchWithAuth(`/appointments/schedules/${id}/`, {
    method: "DELETE",
  });

export const getCurrentUser = () =>
  fetchWithAuth("/core/auth/me/");




export const getStockAdjustments = () =>
  fetchWithAuth("/supply-chain/adjustments/");

export const createStockAdjustment = (data: any) =>
  fetchWithAuth("/supply-chain/adjustments/", {
    method: "POST",
    body: JSON.stringify(data),
  });

/* =====================================
   DOCTOR DASHBOARD
===================================== */

export interface DoctorDashboardEncounter {
  encounter_id: number;
  visit_number: string;
  patient_id: number;
  patient_number: string;
  patient_name: string;
  encounter_type: string;
  status: string;
  visit_date: string;
  alert_count: number;
}

export const getDoctorDashboard = (): Promise<DoctorDashboardEncounter[]> =>
  fetchWithAuth("/clinical/doctor-dashboard/");





/* =====================================
   HEALTHCARE SERVICE CATALOGUE
===================================== */

export interface HealthcareServiceCategory {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface HealthcareService {
  id: number;
  category: number;
  category_name?: string;
  parent: number | null;
  parent_name?: string | null;
  code: string;
  name: string;
  description?: string | null;
  care_settings: string[];
  applicable_facility_levels: string[];
  is_referral_destination: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface FacilityHealthcareService {
  id: number;
  facility: number;
  service: number;
  service_name?: string;
  service_code?: string;
  department: number | null;
  department_name?: string | null;
  local_display_name?: string | null;
  is_available: boolean;
  accepts_referrals: boolean;
  notes?: string | null;
}

export const getHealthcareServiceCategories = () =>
  fetchWithAuth("/clinical/service-categories/");

export const createHealthcareServiceCategory = (data: {
  code: string;
  name: string;
  description?: string;
  sort_order?: number;
  is_active?: boolean;
}) =>
  fetchWithAuth("/clinical/service-categories/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateHealthcareServiceCategory = (
  id: number,
  data: Partial<HealthcareServiceCategory>
) =>
  fetchWithAuth(`/clinical/service-categories/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const getHealthcareServices = () =>
  fetchWithAuth("/clinical/healthcare-services/");

export const createHealthcareService = (data: {
  category: number;
  parent?: number | null;
  code: string;
  name: string;
  description?: string;
  care_settings: string[];
  applicable_facility_levels: string[];
  is_referral_destination: boolean;
  sort_order?: number;
  is_active?: boolean;
}) =>
  fetchWithAuth("/clinical/healthcare-services/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateHealthcareService = (
  id: number,
  data: Partial<HealthcareService>
) =>
  fetchWithAuth(`/clinical/healthcare-services/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const getFacilityHealthcareServices = () =>
  fetchWithAuth("/clinical/facility-services/");

export const createFacilityHealthcareService = (data: {
  service: number;
  department?: number | null;
  local_display_name?: string;
  is_available: boolean;
  accepts_referrals: boolean;
  notes?: string;
}) =>
  fetchWithAuth("/clinical/facility-services/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateFacilityHealthcareService = (
  id: number,
  data: Partial<FacilityHealthcareService>
) =>
  fetchWithAuth(`/clinical/facility-services/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const getReferralDestinations = () =>
  fetchWithAuth("/clinical/referral-destinations/");
