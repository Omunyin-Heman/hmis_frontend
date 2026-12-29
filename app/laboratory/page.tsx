"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "../lib/api";

interface Patient {
  id: number;
  patient_number?: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
}

interface LabTestParameter {
  id: number;
  name: string;
  code: string;
  unit?: string;
  display_order: number;
  result_type?: "text" | "numeric" | "qualitative" | "choice";
  allowed_values?: string[];
  provisional_decision_limit?: {
    display_range?: string | null;
    min_value?: string | null;
    max_value?: string | null;
    unit?: string | null;
    label?: string | null;
  } | null;
  reference_range?: {
    display_range?: string | null;
    min_value?: string | null;
    max_value?: string | null;
    unit?: string | null;
  } | null;
}

interface ParameterResult {
  parameter_id: number;
  parameter_name: string;
  code: string;
  input_value: unknown;
  unit?: string | null;
  normal_range?: string | null;
  provisional_decision_limit?: {
    display_range?: string | null;
    min_value?: string | null;
    max_value?: string | null;
    unit?: string | null;
    label?: string | null;
  } | null;
  flag?: string | null;
}

interface LabTest {
  id: number;
  name: string;
  code?: string;
  category?: string;
  specimen_type?: string;
  normal_range?: string;
  unit?: string;
  parameters?: LabTestParameter[];
}

interface LabOrderItem {
  id: number;
  test: number;
  test_detail?: LabTest;
}

interface LabResult {
  id: number;
  order: number;
  result_data: Record<string, unknown>;
  parameter_results?: ParameterResult[];
  verified_by?: number | null;
  verified_by_name?: string | null;
  created_at: string;
}

interface LabSample {
  id: number;
  order: number;
  specimen_id: string;
  collected_at: string;
  collected_by?: number | null;
}

interface LabOrder {
  id: number;
  patient: number;
  encounter: number;
  requesting_doctor_name?: string | null;
  status: string;
  priority: string;
  clinical_indication?: string;
  created_at: string;
  items?: LabOrderItem[];
  patient_details?: Patient;
  laboratory_result?: LabResult | null;
}

interface LabReportPayload {
  facility: {
    id: number;
    name: string;
    facility_code?: string | null;
    registration_number?: string | null;
    address?: string | null;
    location?: string | null;
    county?: string | null;
    sub_county?: string | null;
    phone?: string | null;
    email?: string | null;
    website?: string | null;
    report_heading?: string | null;
    tagline?: string | null;
    report_footer?: string | null;
    logo_url?: string | null;
  };
  patient: {
    id: number;
    patient_number?: string | null;
    name?: string | null;
    date_of_birth?: string | null;
    gender?: string | null;
    phone?: string | null;
  };
  order: LabOrder;
  requesting_doctor?: { name?: string | null; email?: string | null } | null;
  sample?: {
    specimen_id?: string | null;
    collected_at?: string | null;
    collected_by?: string | null;
  } | null;
  tests: LabOrderItem[];
  result: LabResult;
  report_status: "FINAL";
}
interface CBCResult {
  hemoglobin: string;
  wbc: string;
  platelets: string;
  rbc: string;
  hematocrit: string;
  mcv: string;
  mch: string;
  mchc: string;
  neutrophils: string;
  lymphocytes: string;
  monocytes: string;
  eosinophils: string;
  basophils: string;
  comments: string;
}

const emptyCBCResult: CBCResult = {
  hemoglobin: "",
  wbc: "",
  platelets: "",
  rbc: "",
  hematocrit: "",
  mcv: "",
  mch: "",
  mchc: "",
  neutrophils: "",
  lymphocytes: "",
  monocytes: "",
  eosinophils: "",
  basophils: "",
  comments: "",
};

function getPatientName(patient?: Patient) {
  if (!patient) return "Loading...";

  const name = [
    patient.first_name,
    patient.middle_name,
    patient.last_name,
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  return name || `Patient #${patient.id}`;
}

function getStatusClasses(status: string) {
  switch (status.toLowerCase()) {
    case "completed":
      return "bg-green-100 text-green-700";

    case "processing":
      return "bg-yellow-100 text-yellow-700";

    case "collected":
      return "bg-purple-100 text-purple-700";

    case "cancelled":
      return "bg-red-100 text-red-700";

    case "pending":
    default:
      return "bg-blue-100 text-blue-700";
  }
}

function generateSpecimenId(orderId: number) {
  const timestamp = Date.now().toString().slice(-8);
  return `SP-${orderId}-${timestamp}`;
}

function isCBCOrder(order: LabOrder) {
  return (order.items || []).some((item) => {
    const name = item.test_detail?.name?.toLowerCase() || "";
    const code = item.test_detail?.code?.toLowerCase() || "";

    return (
      ["cbc", "fbc", "fhg"].includes(code) ||
      name.includes("complete blood count") ||
      name.includes("full blood count") ||
      name.includes("full haemogram") ||
      name.includes("full hemogram") ||
      name.includes("cbc")
    );
  });
}


function hasUnparameterizedNonCBCItem(order: LabOrder) {
  return (order.items || []).some((item) => {
    const name = item.test_detail?.name?.toLowerCase() || "";
    const code = item.test_detail?.code?.toLowerCase() || "";

    const isCBCItem =
      ["cbc", "fbc", "fhg"].includes(code) ||
      name.includes("complete blood count") ||
      name.includes("full blood count") ||
      name.includes("full haemogram") ||
      name.includes("full hemogram") ||
      name.includes("cbc");

    return !isCBCItem && !(item.test_detail?.parameters?.length);
  });
}

function formatResultValue(value: unknown) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  return String(value);
}

export default function LabPage() {
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [patients, setPatients] = useState<Record<number, Patient>>({});
  const [samples, setSamples] = useState<Record<number, LabSample>>({});

  const [loading, setLoading] = useState(true);

  const [collectingOrderId, setCollectingOrderId] = useState<number | null>(
    null
  );

  const [processingOrderId, setProcessingOrderId] = useState<number | null>(
    null
  );

  const [savingResultOrderId, setSavingResultOrderId] = useState<number | null>(
    null
  );

  const [verifyingResultId, setVerifyingResultId] = useState<number | null>(
    null
  );

  const [resultOrder, setResultOrder] = useState<LabOrder | null>(null);

  const [cbcResult, setCBCResult] = useState<CBCResult>(emptyCBCResult);

  const [parameterValues, setParameterValues] = useState<Record<string, string>>({});

  const [genericResult, setGenericResult] = useState("");

  const [error, setError] = useState<string | null>(null);

  const [success, setSuccess] = useState<string | null>(null);
  const [report, setReport] = useState<LabReportPayload | null>(null);
  const [reportLoadingOrderId, setReportLoadingOrderId] = useState<number | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  async function loadOrders() {
    try {
      setError(null);

      const data = await fetchWithAuth("/laboratory/orders/");



      const normalizedData: LabOrder[] = Array.isArray(data)
        ? data
        : data?.results || [];

      setOrders(normalizedData);

      const patientIds = [
        ...new Set(
          normalizedData
            .map((order) => order.patient)
            .filter(
              (id): id is number => typeof id === "number"
            )
        ),
      ];

      const patientResults = await Promise.all(
        patientIds.map(async (patientId) => {
          try {
            const patient = await fetchWithAuth(
              `/patients/${patientId}/`
            );

            return {
              id: patientId,
              patient,
            };
          } catch (error) {
            console.error(
              `Failed to load patient ${patientId}:`,
              error
            );

            return {
              id: patientId,
              patient: null,
            };
          }
        })
      );

      const patientMap: Record<number, Patient> = {};

      patientResults.forEach(({ id, patient }) => {
        if (patient) {
          patientMap[id] = patient;
        }
      });

      setPatients(patientMap);

      const sampleResults = await Promise.all(
        normalizedData.map(async (order) => {
          try {
            const data = await fetchWithAuth(
              `/laboratory/samples/?order=${order.id}`
            );

            const sampleList: LabSample[] = Array.isArray(data)
              ? data
              : data?.results || [];

            return {
              orderId: order.id,
              sample: sampleList[0] || null,
            };
          } catch (error) {
            console.error(
              `Failed to load sample for order ${order.id}:`,
              error
            );

            return {
              orderId: order.id,
              sample: null,
            };
          }
        })
      );

      const sampleMap: Record<number, LabSample> = {};

      sampleResults.forEach(({ orderId, sample }) => {
        if (sample) {
          sampleMap[orderId] = sample;
        }
      });

      setSamples(sampleMap);
    } catch (error) {
      console.error("Failed to load lab orders:", error);

      setOrders([]);

      setError("Failed to load laboratory orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  function clearMessages() {
    setError(null);
    setSuccess(null);
  }

  async function handleCollectSample(order: LabOrder) {
    if (order.status !== "pending") {
      return;
    }

    try {
      clearMessages();

      setCollectingOrderId(order.id);

      const specimenId = generateSpecimenId(order.id);

      await fetchWithAuth("/laboratory/samples/", {
        method: "POST",

        body: JSON.stringify({
          order: order.id,
          collected_at: new Date().toISOString(),
          specimen_id: specimenId,
        }),
      });

      await loadOrders();

      setSuccess(
        `Sample collected successfully. Specimen ID: ${specimenId}`
      );
    } catch (error) {
      console.error("Failed to collect sample:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Failed to collect sample.";

      setError(message);
    } finally {
      setCollectingOrderId(null);
    }
  }

  async function handleStartProcessing(order: LabOrder) {
    if (order.status !== "collected") {
      return;
    }

    try {
      clearMessages();

      setProcessingOrderId(order.id);

      await fetchWithAuth(
        `/laboratory/orders/${order.id}/mark_processing/`,
        {
          method: "PATCH",
        }
      );

      await loadOrders();

      setSuccess(
        `Laboratory order #${order.id} is now being processed.`
      );
    } catch (error) {
      console.error("Failed to mark order as processing:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Failed to start processing.";

      setError(message);
    } finally {
      setProcessingOrderId(null);
    }
  }

  function openResultEntry(order: LabOrder) {
    clearMessages();
    setResultOrder(order);

    const saved = order.laboratory_result;
    const data = saved?.result_data || {};
    const legacyKeys: Record<string, string[]> = {
      HB: ["hemoglobin", "hb"], WBC: ["wbc"], PLT: ["platelets", "plt"],
      RBC: ["rbc"], HCT: ["hematocrit", "hct"], MCV: ["mcv"], MCH: ["mch"],
      MCHC: ["mchc"], NEUT: ["neutrophils", "neut"],
      LYMPH: ["lymphocytes", "lymph"], MONO: ["monocytes", "mono"],
      EOS: ["eosinophils", "eos"], BASO: ["basophils", "baso"],
    };
    const values: Record<string, string> = {};

    for (const item of order.items || []) {
      for (const parameter of item.test_detail?.parameters || []) {
        const parameterKey = parameter.code || parameter.name;
        const savedParameter = saved?.parameter_results?.find(
          (result) =>
            (result.code || "").toUpperCase() === parameterKey.toUpperCase()
        );
        const keys = [
          parameterKey, parameterKey.toLowerCase(),
          parameter.name, parameter.name.toLowerCase(),
          ...(legacyKeys[parameterKey.toUpperCase()] || []),
        ];
        const key = keys.find((candidate) => {
          if (!Object.prototype.hasOwnProperty.call(data, candidate)) {
            return false;
          }

          const candidateValue = data[candidate];
          return (
            candidateValue !== undefined &&
            candidateValue !== null &&
            !(typeof candidateValue === "string" && !candidateValue.trim())
          );
        });
        const savedParameterValue = savedParameter?.input_value;
        const hasSavedParameterValue =
          savedParameterValue !== undefined &&
          savedParameterValue !== null &&
          !(
            typeof savedParameterValue === "string" &&
            !savedParameterValue.trim()
          );
        const value = hasSavedParameterValue
          ? savedParameterValue
          : key
            ? data[key]
            : "";
        values[parameterKey] = value == null ? "" : String(value);
      }
    }

    setParameterValues(values);
    setCBCResult({
      ...emptyCBCResult,
      comments: typeof data.comments === "string" ? data.comments : "",
    });
    setGenericResult(data.result == null ? "" : String(data.result));
  }

  function closeResultEntry() {
    setResultOrder(null);

    setCBCResult(emptyCBCResult);

    setParameterValues({});

    setGenericResult("");
  }

  function updateCBCField(
    field: keyof CBCResult,
    value: string
  ) {
    setCBCResult((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSaveResult() {
    if (!resultOrder) {
      return;
    }

    try {
      clearMessages();

      setSavingResultOrderId(resultOrder.id);

      const isCBC = isCBCOrder(resultOrder);

      const resultData: Record<string, unknown> = isCBC
        ? {
            ...(resultOrder.laboratory_result?.result_data || {}),
            test_type: "CBC",
            comments: cbcResult.comments,
            ...(hasUnparameterizedNonCBCItem(resultOrder) ? { result: genericResult } : {}),
            ...Object.fromEntries(
              Object.entries(parameterValues)

                .flatMap(([code, value]) => {
                  const legacyKeys: Record<string, string> = {
                    HB: "hemoglobin",
                    WBC: "wbc",
                    PLT: "platelets",
                    RBC: "rbc",
                    HCT: "hematocrit",
                    MCV: "mcv",
                    MCH: "mch",
                    MCHC: "mchc",
                    NEUT: "neutrophils",
                    LYMPH: "lymphocytes",
                    MONO: "monocytes",
                    EOS: "eosinophils",
                    BASO: "basophils",
                  };

                  const entries: [string, string][] = [[code, value]];
                  const legacyKey = legacyKeys[code.toUpperCase()];

                  if (legacyKey) {
                    entries.push([legacyKey, value]);
                  }

                  return entries;
                })
            ),
          }
        : {
            ...(resultOrder.laboratory_result?.result_data || {}),
            ...Object.fromEntries(Object.entries(parameterValues)),
            result: genericResult,
          };

      const existingResult = resultOrder.laboratory_result;

      await fetchWithAuth(
        existingResult
          ? `/laboratory/results/${existingResult.id}/`
          : "/laboratory/results/",
        {
          method: existingResult ? "PATCH" : "POST",
          body: JSON.stringify({
            ...(existingResult ? {} : { order: resultOrder.id }),
            result_data: resultData,
          }),
        }
      );
      closeResultEntry();

      await loadOrders();

      setSuccess(
        `Result saved successfully for laboratory order #${resultOrder.id}.`
      );
    } catch (error) {
      console.error("Failed to save laboratory result:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Failed to save laboratory result.";

      setError(message);
    } finally {
      setSavingResultOrderId(null);
    }
  }

  async function handleVerifyResult(result: LabResult) {
    try {
      clearMessages();

      setVerifyingResultId(result.id);

      await fetchWithAuth(
        `/laboratory/results/${result.id}/verify/`,
        {
          method: "PATCH",
        }
      );

      await loadOrders();

      setSuccess(
        `Laboratory result #${result.id} has been verified.`
      );
    } catch (error) {
      console.error("Failed to verify result:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Failed to verify laboratory result.";

      setError(message);
    } finally {
      setVerifyingResultId(null);
    }
  }

  async function handleOpenFinalReport(order: LabOrder) {
    const currentResult = order.laboratory_result;

    if (
      order.status !== "completed" ||
      !currentResult?.verified_by
    ) {
      setReportError("Only completed, verified laboratory results can be printed as final reports.");
      return;
    }

    try {
      setReportError(null);
      setReport(null);
      setReportLoadingOrderId(order.id);

      const data = await fetchWithAuth(
        `/laboratory/orders/${order.id}/report/`
      );

      if (!data || data.report_status !== "FINAL" || !data.result?.verified_by) {
        throw new Error("The server did not return a verified final report.");
      }

      setReport(data as LabReportPayload);
    } catch (err) {
      console.error("Failed to load final laboratory report:", err);
      setReportError(
        err instanceof Error
          ? err.message
          : "Unable to load the final laboratory report."
      );
    } finally {
      setReportLoadingOrderId(null);
    }
  }
  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">
          Laboratory Workbench
        </h1>

        <div className="bg-white p-6 rounded-xl shadow">
          Loading laboratory workflow...
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Laboratory Workbench
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          Orders - Sample Collection - Processing - Result Entry -
          Verification &#8594; Doctor View
        </p>
      </div>

      {/* Messages */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <p className="font-semibold">Laboratory Error</p>

          <p className="text-sm mt-1">
            {error}
          </p>
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
          <p className="font-semibold">Success</p>

          <p className="text-sm mt-1">
            {success}
          </p>
        </div>
      )}

      {/* Workflow summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-white border rounded-xl p-4">
          <p className="text-xs text-gray-500">
            Pending
          </p>

          <p className="text-2xl font-bold text-blue-600">
            {
              orders.filter(
                (order) => order.status === "pending"
              ).length
            }
          </p>
        </div>

        <div className="bg-white border rounded-xl p-4">
          <p className="text-xs text-gray-500">
            Collected
          </p>

          <p className="text-2xl font-bold text-purple-600">
            {
              orders.filter(
                (order) => order.status === "collected"
              ).length
            }
          </p>
        </div>

        <div className="bg-white border rounded-xl p-4">
          <p className="text-xs text-gray-500">
            Processing
          </p>

          <p className="text-2xl font-bold text-yellow-600">
            {
              orders.filter(
                (order) => order.status === "processing"
              ).length
            }
          </p>
        </div>

        <div className="bg-white border rounded-xl p-4">
          <p className="text-xs text-gray-500">
            Completed
          </p>

          <p className="text-2xl font-bold text-green-600">
            {
              orders.filter(
                (order) => order.status === "completed"
              ).length
            }
          </p>
        </div>

        <div className="bg-white border rounded-xl p-4">
          <p className="text-xs text-gray-500">
            Total Orders
          </p>

          <p className="text-2xl font-bold text-gray-900">
            {orders.length}
          </p>
        </div>
      </div>

      {/* Orders */}
      {orders.length === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow">
          No laboratory orders found.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const patient =
              order.patient_details ||
              patients[order.patient];

            const tests = order.items || [];

            const sample = samples[order.id];

            const result = order.laboratory_result;

            const isCollecting =
              collectingOrderId === order.id;

            const isProcessing =
              processingOrderId === order.id;

            const isSavingResult =
              savingResultOrderId === order.id;

            const isVerifying = Boolean(
              result && verifyingResultId === result.id
            );

            return (
              <div
                key={order.id}
                className="bg-white border rounded-xl shadow-sm overflow-hidden"
              >
                {/* Order header */}
                <div className="px-5 py-4 border-b bg-gray-50 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-500">
                      Laboratory Order
                    </p>

                    <p className="font-bold text-gray-900">
                      Order #{order.id}
                    </p>

                    <p className="text-xs text-gray-500">
                      Encounter #{order.encounter}
                    </p>
                  </div>

                  <span
                    className={`inline-block w-fit px-3 py-1 rounded-full text-sm font-medium ${getStatusClasses(
                      order.status
                    )}`}
                  >
                    {order.status || "Pending"}
                  </span>
                </div>

                <div className="p-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {/* Patient */}
                    <div>
                      <p className="text-gray-500 text-sm mb-1">
                        Patient
                      </p>

                      <p className="font-semibold text-gray-900">
                        {getPatientName(patient)}
                      </p>

                      {patient?.patient_number && (
                        <p className="text-sm text-gray-500">
                          MRN: {patient.patient_number}
                        </p>
                      )}
                    </div>

                    {/* Tests */}
                    <div>
                      <p className="text-gray-500 text-sm mb-1">
                        Test
                      </p>

                      {tests.length > 0 ? (
                        <div className="space-y-1">
                          {tests.map((item) => (
                            <p
                              key={item.id}
                              className="font-semibold text-gray-900"
                            >
                              {item.test_detail?.name ||
                                `Test #${item.test}`}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <p className="font-semibold text-gray-500">
                          No tests listed
                        </p>
                      )}
                    </div>

                    {/* Priority */}
                    <div>
                      <p className="text-gray-500 text-sm mb-1">
                        Priority
                      </p>

                      <p className="font-semibold capitalize">
                        {order.priority || "Routine"}
                      </p>
                    </div>

                    {/* Requesting doctor */}
                    <div>
                      <p className="text-gray-500 text-sm mb-1">
                        Requesting Doctor
                      </p>
                      <p className="font-semibold text-gray-900">
                        {order.requesting_doctor_name || "Not assigned"}
                      </p>
                    </div>

                    {/* Clinical indication */}
                    <div>
                      <p className="text-gray-500 text-sm mb-1">
                        Clinical Indication
                      </p>

                      <p className="text-gray-800">
                        {order.clinical_indication || "-"}
                      </p>
                    </div>

                    {/* Date */}
                    <div>
                      <p className="text-gray-500 text-sm mb-1">
                        Ordered
                      </p>

                      <p className="text-gray-800">
                        {order.created_at
                          ? new Date(
                              order.created_at
                            ).toLocaleString()
                          : "-"}
                      </p>
                    </div>

                    {/* Specimen */}
                    <div>
                      <p className="text-gray-500 text-sm mb-1">
                        Specimen
                      </p>

                      {sample ? (
                        <>
                          <p className="font-semibold text-gray-900">
                            {sample.specimen_id}
                          </p>

                          <p className="text-xs text-gray-500">
                            Collected{" "}
                            {new Date(
                              sample.collected_at
                            ).toLocaleString()}
                          </p>
                        </>
                      ) : (
                        <p className="text-gray-500">
                          Not collected
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Workflow */}
                  <div className="mt-6 pt-5 border-t">
                    <p className="text-sm font-semibold text-gray-800">
                      Laboratory Workflow
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      {order.status === "pending" &&
                        "Sample has not been collected."}

                      {order.status === "collected" &&
                        "Sample collected. Ready for laboratory processing."}

                      {order.status === "processing" &&
                        "Sample is being processed. Result entry is available."}

                      {order.status === "completed" &&
                        "Result has been verified and the order is complete."}

                      {order.status === "cancelled" &&
                        "This laboratory order was cancelled."}
                    </p>

                    {/* Actions */}
                    <div className="mt-4 flex flex-wrap gap-3">
                      {order.status === "pending" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCollectSample(order)
                          }
                          disabled={isCollecting}
                          className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isCollecting
                            ? "Collecting..."
                            : "Collect Sample"}
                        </button>
                      )}

                      {order.status === "collected" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleStartProcessing(order)
                          }
                          disabled={isProcessing}
                          className="px-4 py-2 rounded-lg bg-yellow-600 text-white font-medium hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isProcessing
                            ? "Starting..."
                            : "Start Processing"}
                        </button>
                      )}

                      {order.status === "processing" && (
                        <button
                          type="button"
                          onClick={() =>
                            openResultEntry(order)
                          }
                          className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700"
                        >
                          Enter Result
                        </button>
                      )}

                      {result && (
                        <button
                          type="button"
                          onClick={() =>
                            openResultEntry(order)
                          }
                          className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50"
                        >
                          View Result
                        </button>
                      )}

                      {result &&
                        !result.verified_by &&
                        order.status === "processing" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleVerifyResult(result)
                            }
                            disabled={isVerifying}
                            className="px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isVerifying
                              ? "Verifying..."
                              : "Verify Result"}
                          </button>
                        )}~
                    </div>
                  </div>

                      {order.status === "completed" && result?.verified_by && (
                        <button
                          type="button"
                          onClick={() => handleOpenFinalReport(order)}
                          disabled={reportLoadingOrderId === order.id}
                          className="px-4 py-2 rounded-lg bg-gray-900 text-white font-medium hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {reportLoadingOrderId === order.id
                            ? "Loading Report..."
                            : "Print Final Report"}
                        </button>
                      )}

                  {/* Existing result summary */}
                  {result && (
                    <div className="mt-5 rounded-xl border bg-gray-50 p-4">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4">
                        <div>
                          <p className="font-semibold text-gray-900">
                            Laboratory Result
                          </p>

                          <p className="text-xs text-gray-500">
                            Created{" "}
                            {new Date(
                              result.created_at
                            ).toLocaleString()}
                          </p>
                        </div>

                        {result.verified_by ? (
                          <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
                            Verified
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-sm font-medium">
                            Awaiting Verification
                          </span>
                        )}
                      </div>

                      {result.parameter_results && result.parameter_results.length > 0 ? (
                        <div className="overflow-x-auto rounded-lg border bg-white">
                          <table className="w-full text-sm text-left">
                            <thead className="bg-gray-100 text-gray-700">
                              <tr>
                                <th className="p-3">Parameter</th>
                                <th className="p-3">Result</th>
                                <th className="p-3">Unit</th>
                                <th className="p-3">Reference interval</th>
                                <th className="p-3">Flag</th>
                              </tr>
                            </thead>
                            <tbody>
                              {result.parameter_results.map((item, index) => (
                                <tr key={`${item.parameter_id}-${index}`} className="border-t">
                                  <td className="p-3 font-medium">{item.parameter_name || item.code}</td>
                                  <td className="p-3">{item.input_value === null || item.input_value === undefined || String(item.input_value).trim() === "" ? "Not entered" : formatResultValue(item.input_value)}</td>
                                  <td className="p-3">{item.unit || item.provisional_decision_limit?.unit || "-"}</td>
                                  <td className="p-3">
                                    {item.normal_range ||
                                      (item.provisional_decision_limit?.display_range
                                        ? `PROVISIONAL: ${item.provisional_decision_limit.display_range}`
                                        : "Not configured")}
                                  </td>
                                  <td className="p-3">{item.input_value === null || item.input_value === undefined || String(item.input_value).trim() === "" ? "\u2014" : item.flag || "UNCLASSIFIED"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {Object.entries(result.result_data || {})
                            .filter(([key]) => key !== "test_type" && key !== "comments")
                            .map(([key, value]) => (
                              <div key={key} className="bg-white border rounded-lg p-3">
                                <p className="text-xs text-gray-500 capitalize">{key.replace(/_/g, " ")}</p>
                                <p className="font-semibold text-gray-900 mt-1">{formatResultValue(value)}</p>
                              </div>
                            ))}
                        </div>
                      )}

                      {typeof result.result_data?.comments === "string" &&
                          result.result_data.comments && (
                        <div className="mt-4 bg-white border rounded-lg p-3">
                          <p className="text-xs text-gray-500">
                            Technician Comments
                          </p>

                          <p className="text-sm text-gray-800 mt-1">
                            {String(
                              result.result_data.comments
                            )}
                          </p>
                        </div>
                      )}

                      {result.verified_by_name && (
                        <p className="text-xs text-gray-500 mt-3">
                          Verified by:{" "}
                          <span className="font-medium text-gray-700">
                            {result.verified_by_name}
                          </span>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Result Entry Modal */}
      {resultOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Laboratory Result Entry
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Order #{resultOrder.id} -{" "}
                  {getPatientName(
                    resultOrder.patient_details ||
                      patients[resultOrder.patient]
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={closeResultEntry}
                className="text-gray-500 hover:text-gray-900 text-2xl"
              >
                X
              </button>
            </div>

            <div className="p-6">
              {/* Order information */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">
                    Patient
                  </p>

                  <p className="font-semibold">
                    {getPatientName(
                      resultOrder.patient_details ||
                        patients[resultOrder.patient]
                    )}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">
                    Specimen
                  </p>

                  <p className="font-semibold">
                    {samples[resultOrder.id]?.specimen_id ||
                      "-"}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">
                    Test
                  </p>

                  <p className="font-semibold">
                    {(resultOrder.items || [])
                      .map(
                        (item) =>
                          item.test_detail?.name ||
                          `Test #${item.test}`
                      )
                      .join("-") || "-"}
                  </p>
                </div>
              </div>

                <div>
                  {(() => {
                    const parameters = (resultOrder.items || [])
                      .flatMap((item) => item.test_detail?.parameters || [])
                      .sort((a, b) => a.display_order - b.display_order);

                    if (parameters.length === 0) {
                      return null;
                    }

                    return (
                      <div className="mb-6">
                        <h3 className="mb-1 text-lg font-bold text-gray-900">
                          Test Parameters
                        </h3>
                        <p className="mb-3 text-sm text-gray-500">
                          Enter results for configured parameters. Reference ranges
                          appear only when configured by the laboratory.
                        </p>
                        <div className="overflow-x-auto rounded-lg border border-gray-200">
                          <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                                  Parameter
                                </th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                                  Result
                                </th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                                  Unit
                                </th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                                  Reference range
                                </th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                                  Flag
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white">
                              {parameters.map((parameter) => {
                                const parameterKey = parameter.code || parameter.name;
                                const reference = parameter.reference_range;
                                const provisionalLimit = parameter.provisional_decision_limit;
                                const savedResult = resultOrder.laboratory_result;
                                const savedParameter = savedResult?.parameter_results?.find(
                                  (item) =>
                                    (item.code || "").toUpperCase() ===
                                    parameterKey.toUpperCase()
                                );
                                const isReadOnly = Boolean(savedResult?.verified_by);
                                const entryValue = parameterValues[parameterKey] ?? "";
                                const rawValue = String(entryValue).trim();
                                const savedValue = savedParameter?.input_value;
                                const matchesSavedValue =
                                  savedValue != null &&
                                  String(savedValue).trim() === rawValue;

                                const isLipidParameter = [
                                  "TOTAL_CHOLESTEROL",
                                  "TRIGLYCERIDES",
                                  "HDL",
                                  "LDL",
                                ].includes(parameterKey.toUpperCase());
                                const minText = reference?.min_value;
                                const maxText = reference?.max_value;
                                const hasMin =
                                  minText != null && String(minText).trim() !== "";
                                const hasMax =
                                  maxText != null && String(maxText).trim() !== "";
                                const min = hasMin ? Number(minText) : NaN;
                                const max = hasMax ? Number(maxText) : NaN;
                                const hasNumericMin = hasMin && Number.isFinite(min);
                                const hasNumericMax = hasMax && Number.isFinite(max);
                                let displayedFlag = "PENDING";

                                if (rawValue) {
                                  if (isReadOnly && matchesSavedValue && savedParameter?.flag) {
                                    displayedFlag = savedParameter.flag;
                                  } else {
                                    const numericValue = Number(rawValue);

                                    if (!hasNumericMin && !hasNumericMax) {
                                      displayedFlag = provisionalLimit
                                        ? "PROVISIONAL - REVIEW REQUIRED"
                                        : "UNCONFIGURED";
                                    } else if (!Number.isFinite(numericValue)) {
                                      displayedFlag = "UNCLASSIFIED";
                                    } else if (hasNumericMin && numericValue < min) {
                                      displayedFlag = "LOW";
                                    } else if (hasNumericMax && numericValue > max) {
                                      displayedFlag = "HIGH";
                                    } else if (hasNumericMin && hasNumericMax) {
                                      displayedFlag = "NORMAL";
                                    } else {
                                      displayedFlag = "UNCLASSIFIED";
                                    }
                                  }
                                }
                                return (
                                  <tr key={`${parameter.id}-${parameterKey}`}>
                                    <td className="px-4 py-3 font-medium text-gray-900">
                                      {parameter.name}
                                    </td>
                                    <td className="px-4 py-3">
                                      {parameter.result_type === "qualitative" ||
                                      parameter.result_type === "choice" ? (
                                        <select
                                          aria-label={`${parameter.name} result`}
                                          value={entryValue}
                                          disabled={isReadOnly}
                                          onChange={(event) =>
                                            setParameterValues((previous) => ({
                                              ...previous,
                                              [parameterKey]: event.target.value,
                                            }))
                                          }
                                          className="w-40 rounded-md border border-gray-300 px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50"
                                        >
                                          <option value="">Select result</option>
                                          {(parameter.allowed_values ?? []).map((option) => (
                                            <option key={option} value={option}>
                                              {option}
                                            </option>
                                          ))}
                                        </select>
                                      ) : (
                                        <input
                                          type={
                                            parameter.result_type === "numeric" || isCBCOrder(resultOrder)
                                              ? "number"
                                              : "text"
                                          }
                                          step={
                                            parameter.result_type === "numeric" || isCBCOrder(resultOrder)
                                              ? "any"
                                              : undefined
                                          }
                                          aria-label={`${parameter.name} result`}
                                          value={entryValue}
                                          readOnly={isReadOnly}
                                          onChange={(event) =>
                                            setParameterValues((previous) => ({
                                              ...previous,
                                              [parameterKey]: event.target.value,
                                            }))
                                          }
                                          className="w-40 rounded-md border border-gray-300 px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-500 read-only:bg-gray-50"
                                        />
                                      )}
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">
                                      {parameter.unit || reference?.unit || parameter.provisional_decision_limit?.unit || "Not configured"}
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">
                                      {reference?.display_range ||
                                        (parameter.provisional_decision_limit?.display_range
                                          ? `PROVISIONAL: ${parameter.provisional_decision_limit.display_range}`
                                          : "Not configured")}
                                    </td>
                                    <td className="px-4 py-3">
                                  <span
                                    className={
                                      displayedFlag === "CRITICAL_HIGH" || displayedFlag === "CRITICAL_LOW"
                                        ? "font-extrabold text-red-950 bg-red-100 rounded px-2 py-1 ring-1 ring-red-400"
                                        : displayedFlag === "HIGH"
                                          ? "font-semibold text-red-700"
                                          : displayedFlag === "LOW"
                                            ? "font-semibold text-yellow-700"
                                            : displayedFlag === "NORMAL"
                                              ? "font-semibold text-green-700"
                                              : "text-gray-500"
                                    }
                                  >
                                    {displayedFlag === "PENDING" ? "\u2014" : displayedFlag}
                                  </span>
                                </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="mb-5">
                    <h3 className="text-lg font-bold text-gray-900">
                      Laboratory Result / Interpretation
                    </h3>
                    <p className="text-sm text-gray-500">
                      Enter narrative findings or interpretation where applicable.
                    </p>
                  </div>
                  <textarea
                    value={genericResult}
                    readOnly={Boolean(resultOrder.laboratory_result?.verified_by)}
                    onChange={(event) => setGenericResult(event.target.value)}
                    rows={8}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 read-only:bg-gray-50"
                    placeholder="Enter laboratory findings or interpretation..."
                  />
                </div>

              {isCBCOrder(resultOrder) && (
                <div className="mt-5">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Technician Comments
                  </label>
                  <textarea
                    value={cbcResult.comments}
                    readOnly={Boolean(resultOrder.laboratory_result?.verified_by)}
                    onChange={(event) =>
                      updateCBCField("comments", event.target.value)
                    }
                    rows={4}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 read-only:bg-gray-50"
                    placeholder="Optional laboratory comments..."
                  />
                </div>
              )}

              {/* Modal actions */}
              <div className="mt-6 pt-5 border-t flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeResultEntry}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>

                {!resultOrder.laboratory_result?.verified_by && (
                  <button
                    type="button"
                    onClick={handleSaveResult}
                    disabled={
                      savingResultOrderId ===
                      resultOrder.id
                    }
                    className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {savingResultOrderId ===
                    resultOrder.id
                      ? "Saving Result..."
                      : resultOrder.laboratory_result
                        ? "Update Result"
                        : "Save Result"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {reportError && (
        <div className="fixed bottom-4 right-4 z-[100] max-w-lg rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800 shadow-lg">
          <div className="flex items-start justify-between gap-3">
            <p>{reportError}</p>
            <button
              type="button"
              onClick={() => setReportError(null)}
              className="font-bold"
              aria-label="Dismiss report error"
            >
              X
            </button>
          </div>
        </div>
      )}

      {report && (
        <div className="lab-report-overlay fixed inset-0 z-[90] overflow-y-auto bg-black/50 p-4 md:p-8">
          <div className="lab-report-shell mx-auto max-w-4xl rounded-xl bg-white p-5 shadow-xl md:p-8">
            <div className="lab-report-no-print mb-5 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-lg bg-blue-700 px-5 py-2 font-medium text-white hover:bg-blue-800"
              >
                Print Report
              </button>
              <button
                type="button"
                onClick={() => setReport(null)}
                className="rounded-lg border border-gray-300 px-5 py-2 font-medium text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
            </div>

            <article id="laboratory-print-report" className="bg-white text-gray-900">
              <header className="border-b-2 border-gray-800 pb-4">
  <div className="flex flex-col items-center gap-2 text-center">
    {report.facility.logo_url && (
      <img
        src={report.facility.logo_url}
        alt={`${report.facility.name} logo`}
        className="h-auto w-full max-h-[140px] max-w-[180px] object-contain"
      />
    )}

    <div className="w-full">
      <h1 className="text-2xl font-bold">
        {report.facility.report_heading || report.facility.name}
      </h1>

      {report.facility.tagline && (
        <p className="text-sm italic">{report.facility.tagline}</p>
      )}

      {report.facility.registration_number && (
        <p className="text-sm">
          Registration: {report.facility.registration_number}
        </p>
      )}

      {[
        report.facility.address,
        report.facility.location,
        report.facility.sub_county,
        report.facility.county,
      ].filter(Boolean).join(", ") && (
        <p className="mt-1 text-sm">
          {[
            report.facility.address,
            report.facility.location,
            report.facility.sub_county,
            report.facility.county,
          ].filter(Boolean).join(", ")}
        </p>
      )}

      <p className="text-sm">
        {[
          report.facility.phone,
          report.facility.email,
          report.facility.website,
        ].filter(Boolean).join(" | ")}
      </p>

      <div className="mt-3">
        <p className="font-bold">LABORATORY REPORT</p>
        <p className="mt-1 text-sm font-bold text-green-700">
          FINAL - VERIFIED
        </p>
        <p className="text-xs text-gray-600">
          Order #{report.order.id}
        </p>
      </div>
    </div>
  </div>
</header>

              <section className="mt-5">
                <h2 className="mb-2 border-b pb-1 font-bold">Patient Details</h2>
                <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                  <p><strong>Patient:</strong> {report.patient.name || `Patient #${report.patient.id}`}</p>
                  <p><strong>Patient number:</strong> {report.patient.patient_number || "-"}</p>
                  <p><strong>Date of birth:</strong> {report.patient.date_of_birth || "-"}</p>
                  <p><strong>Gender:</strong> {report.patient.gender || "-"}</p>
                  <p><strong>Phone:</strong> {report.patient.phone || "-"}</p>
                  <p><strong>Order date:</strong> {report.order.created_at ? new Date(report.order.created_at).toLocaleString() : "-"}</p>
                  <p><strong>Requesting doctor:</strong> {report.requesting_doctor?.name || report.order.requesting_doctor_name || "-"}</p>
                  <p><strong>Encounter:</strong> #{report.order.encounter}</p>
                  <p><strong>Specimen ID:</strong> {report.sample?.specimen_id || "-"}</p>
                  <p><strong>Sample collected:</strong> {report.sample?.collected_at ? new Date(report.sample.collected_at).toLocaleString() : "-"}</p>
                </div>
                {report.order.clinical_indication && (
                  <p className="mt-2 text-sm">
                    <strong>Clinical indication:</strong> {report.order.clinical_indication}
                  </p>
                )}
              </section>

              <section className="mt-6">
                <h2 className="mb-2 border-b pb-1 font-bold">Tests Ordered</h2>
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border p-2">Test</th>
                      <th className="border p-2">Code</th>
                      <th className="border p-2">Specimen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(report.tests || report.order.items || []).map((item) => (
                      <tr key={item.id}>
                        <td className="border p-2">{item.test_detail?.name || `Test #${item.test}`}</td>
                        <td className="border p-2">{item.test_detail?.code || "-"}</td>
                        <td className="border p-2">{item.test_detail?.specimen_type || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              <section className="mt-6">
                <h2 className="mb-2 border-b pb-1 font-bold">Results</h2>
                {report.result.parameter_results && report.result.parameter_results.length > 0 ? (
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full border-collapse text-left text-xs sm:text-sm">
                      <thead className="bg-slate-800 text-white">
                        <tr>
                          <th className="border-b border-slate-700 px-3 py-3">Parameter</th>
                          <th className="border-b border-slate-700 px-3 py-3 text-right">Result</th>
                          <th className="border-b border-slate-700 px-3 py-3">Unit</th>
                          <th className="border-b border-slate-700 px-3 py-3">Reference interval</th>
                          <th className="border-b border-slate-700 px-3 py-3 text-center">Interpretation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.result.parameter_results.map((item, index) => {
                          const hasValue =
                            item.input_value !== null &&
                            item.input_value !== undefined &&
                            String(item.input_value).trim() !== "";
                          const flag = String(item.flag || "").trim().toUpperCase();
                          const flagClass =
                            flag === "CRITICAL_HIGH" || flag === "CRITICAL_LOW"
                              ? "bg-red-200 text-red-950 ring-red-500 font-extrabold"
                              : flag === "HIGH"
                                ? "bg-red-100 text-red-800 ring-red-200"
                                : flag === "LOW"
                                  ? "bg-yellow-100 text-yellow-800 ring-yellow-200"
                                  : flag === "NORMAL"
                                    ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                                    : "bg-slate-100 text-slate-600 ring-slate-200";

                          return (
                            <tr key={`${item.parameter_id}-${index}`} className={index % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                              <td className="border-b border-slate-100 px-3 py-2.5 font-medium text-slate-800">
                                {item.parameter_name || item.code}
                                {!hasValue && <span className="mt-0.5 block text-[10px] font-normal text-slate-500">No result entered</span>}
                              </td>
                              <td className="border-b border-slate-100 px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                                {hasValue ? formatResultValue(item.input_value) : "Not entered"}
                              </td>
                              <td className="border-b border-slate-100 px-3 py-2.5 text-slate-600">{item.unit || item.provisional_decision_limit?.unit || "-"}</td>
                              <td className="border-b border-slate-100 px-3 py-2.5 text-slate-600">
                                {item.normal_range ||
                                  (item.provisional_decision_limit?.display_range
                                    ? `PROVISIONAL: ${item.provisional_decision_limit.display_range}`
                                    : "Not configured")}
                              </td>
                              <td className="border-b border-slate-100 px-3 py-2.5 text-center">
                                <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide ring-1 ring-inset ${flagClass}`}>
                                  {!hasValue ? "\u2014" : ["HIGH", "LOW", "NORMAL"].includes(flag) ? flag : flag || "UNCLASSIFIED"}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border p-2">Result field</th>
                        <th className="border p-2">Value</th>
                        <th className="border p-2">Unit / reference range</th>
                        <th className="border p-2">Flag</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(report.result.result_data || {})
                        .filter(([key, value]) =>
                          !["test_type", "comments"].includes(key.toLowerCase()) &&
                          value !== null &&
                          value !== undefined &&
                          !(typeof value === "string" && !value.trim())
                        )
                        .map(([key, value]) => (
                          <tr key={key}>
                            <td className="border p-2">{key.replace(/_/g, " ")}</td>
                            <td className="border p-2 font-semibold">{formatResultValue(value)}</td>
                            <td className="border p-2">-</td>
                            <td className="border p-2">-</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                )}
                {typeof report.result.result_data?.comments === "string" &&
                  report.result.result_data.comments.trim() && (
                    <p className="mt-3 text-sm">
                      <strong>Laboratory comments:</strong>{" "}
                      {report.result.result_data.comments}
                    </p>
                  )}
              </section>

              <section className="mt-6 grid grid-cols-1 gap-3 border-t pt-4 text-sm sm:grid-cols-2">
                <p><strong>Verified by:</strong> {report.result.verified_by_name || "Verified laboratory staff"}</p>
                <p><strong>Verification status:</strong> Verified</p>
              </section>

              {report.facility.report_footer && (
                <footer className="mt-6 border-t pt-3 text-center text-sm">
                  {report.facility.report_footer}
                </footer>
              )}
              <p className="mt-4 text-center text-xs text-gray-500">
                This report was generated from the facility laboratory system.
              </p>
            </article>
          </div>
        </div>
      )}

      <style jsx global>{`
        @page {
          size: A4;
          margin: 12mm;
        }

        @media print {
          body * {
            visibility: hidden !important;
          }

          #laboratory-print-report,
          #laboratory-print-report * {
            visibility: visible !important;
          }

          #laboratory-print-report {
            position: absolute !important;
            inset: 0 auto auto 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            box-shadow: none !important;
            background: white !important;
            color: black !important;
          }

          .lab-report-overlay {
            position: static !important;
            inset: auto !important;
            overflow: visible !important;
            padding: 0 !important;
            background: white !important;
          }

          .lab-report-shell {
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
          }

          .lab-report-no-print {
            display: none !important;
          }

          #laboratory-print-report table {
            page-break-inside: auto;
          }

          #laboratory-print-report tr,
          #laboratory-print-report img {
            page-break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}

interface ResultInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

function ResultInput({
  label,
  value,
  onChange,
  placeholder,
}: ResultInputProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>

      <input
        type="text"
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </div>
  );
}
