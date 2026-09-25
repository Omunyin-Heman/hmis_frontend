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

export const getAdmissions = () =>
  fetchWithAuth("/clinical/admissions/");

export const getAdmission = (id: number) =>
  fetchWithAuth(`/clinical/admissions/${id}/`);

export const createAdmission = (data: any) =>
  fetchWithAuth("/clinical/admissions/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const admitPatient = (data: {
  encounter: number;
  bed: number;
}) =>
  fetchWithAuth("/clinical/admit/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateAdmission = (
  id: number,
  data: any
) =>
  fetchWithAuth(`/clinical/admissions/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteAdmission = (id: number) =>
  fetchWithAuth(`/clinical/admissions/${id}/`, {
    method: "DELETE",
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

export const getAvailableBeds = (wardId?: number) =>
  fetchWithAuth(
    wardId
      ? `/clinical/beds/available/?ward=${wardId}`
      : "/clinical/beds/available/"
  );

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

// Meal Tickets

export const getMealTickets = () =>
  fetchWithAuth("/clinical/meal-tickets/");

export const createMealTicket = (data: any) =>
  fetchWithAuth("/clinical/meal-tickets/", {
    method: "POST",
    body: JSON.stringify(data),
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

export const getPatientVitalsChart = (
  patientId: number
) =>
  fetchWithAuth(
    `/clinical/patients/${patientId}/vitals-chart/`
  );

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



