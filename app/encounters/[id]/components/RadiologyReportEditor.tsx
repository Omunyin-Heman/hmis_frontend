"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getRadiologyOrder,
  createRadiologyReport,
  updateRadiologyReport,
  getCurrentUser,
} from "@/app/lib/api";

interface Props {
  orderId: number;
  onUpdated?: () => void | Promise<void>;
}

type ReportStatus = "Draft" | "Final" | "Verified";

interface ReportFields {
  findings: string;
  impression: string;
  recommendation: string;
  status: ReportStatus;
}

const EMPTY_REPORT: ReportFields = {
  findings: "",
  impression: "",
  recommendation: "",
  status: "Draft",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isReportStatus(value: unknown): value is ReportStatus {
  return value === "Draft" || value === "Final" || value === "Verified";
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function RadiologyReportEditor({
  orderId,
  onUpdated,
}: Props) {
  const [loading, setLoading] = useState(true);
  const [reportId, setReportId] = useState<number | null>(null);
  const [report, setReport] = useState<ReportFields>(EMPTY_REPORT);
  const [canManage, setCanManage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [orderResponse, userResponse] = await Promise.all([
        getRadiologyOrder(orderId),
        getCurrentUser(),
      ]);

      if (!isRecord(orderResponse)) {
        throw new Error("The radiology order response was invalid.");
      }

      const outerUser = isRecord(userResponse) ? userResponse : {};
      const userData = isRecord(outerUser.data) ? outerUser.data : null;

      const user = isRecord(outerUser.user)
        ? outerUser.user
        : userData && isRecord(userData.user)
          ? userData.user
          : userData ?? outerUser;

      const role =
        typeof user.role === "string" ? user.role.toLowerCase() : "";

      setCanManage(
        user.is_superuser === true ||
        role === "admin" ||
        role === "radiology"
      );

      const reportData = orderResponse.report;

      if (isRecord(reportData) && typeof reportData.id === "number") {
        setReportId(reportData.id);

        setReport({
          findings:
            typeof reportData.findings === "string"
              ? reportData.findings
              : "",
          impression:
            typeof reportData.impression === "string"
              ? reportData.impression
              : "",
          recommendation:
            typeof reportData.recommendation === "string"
              ? reportData.recommendation
              : "",
          status: isReportStatus(reportData.status)
            ? reportData.status
            : "Draft",
        });
      } else {
        setReportId(null);
        setReport(EMPTY_REPORT);
      }
    } catch (err) {
      console.error("Unable to load radiology report:", err);
      setError(errorMessage(err, "Unable to load the radiology report."));
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void Promise.resolve().then(() => loadReport());
  }, [loadReport]);

  function update(
    field: "findings" | "impression" | "recommendation",
    value: string
  ) {
    setReport((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function ensureDraftReport(): Promise<number> {
    if (reportId !== null) {
      return reportId;
    }

    const created: unknown = await createRadiologyReport({
      order: orderId,
      findings: report.findings,
      impression: report.impression,
      recommendation: report.recommendation,
      status: "Draft",
    });

    if (!isRecord(created) || typeof created.id !== "number") {
      throw new Error("The server did not return a valid report ID.");
    }

    setReportId(created.id);
    return created.id;
  }

  async function saveReport(status: "Draft" | "Final") {
    if (!canManage || report.status === "Verified") {
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const id = await ensureDraftReport();

      await updateRadiologyReport(id, {
        findings: report.findings,
        impression: report.impression,
        recommendation: report.recommendation,
        status,
      });

      setMessage(
        status === "Final"
          ? "Final report saved."
          : "Draft saved successfully."
      );

      await loadReport();
      await onUpdated?.();
    } catch (err) {
      console.error("Unable to save radiology report:", err);
      setError(errorMessage(err, "Unable to save the report."));
    } finally {
      setLoading(false);
    }
  }

  async function verifyReport() {
    if (!canManage || reportId === null || report.status !== "Final") {
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      await updateRadiologyReport(reportId, {
        status: "Verified",
      });

      setMessage("Report verified successfully.");
      await loadReport();
      await onUpdated?.();
    } catch (err) {
      console.error("Unable to verify radiology report:", err);
      setError(errorMessage(err, "Unable to verify the report."));
    } finally {
      setLoading(false);
    }
  }

  const isDraft = report.status === "Draft";
  const isFinal = report.status === "Final";
  const isVerified = report.status === "Verified";
  const isEditable = canManage && !isVerified;
  const displayStatus = reportId === null ? "Not created" : report.status;

  return (
    <div className="space-y-6 rounded-xl border bg-white p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Radiology Report</h2>

        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            isVerified
              ? "bg-green-100 text-green-800"
              : isFinal
                ? "bg-yellow-100 text-yellow-800"
                : "bg-gray-100 text-gray-700"
          }`}
        >
          {displayStatus}
        </span>
      </div>

      {loading && (
        <p className="text-sm text-gray-500" role="status">
          Loading report...
        </p>
      )}

      {error && (
        <div
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          role="alert"
        >
          {error}
          <button
            type="button"
            onClick={() => void loadReport()}
            disabled={loading}
            className="ml-3 font-semibold underline disabled:opacity-50"
          >
            Retry
          </button>
        </div>
      )}

      {message && (
        <div
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
          role="status"
        >
          {message}
        </div>
      )}

      {isVerified && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          This report has been verified and is now read-only.
        </div>
      )}

      {!canManage && !loading && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          You have read-only access to radiology reports. Only radiology staff,
          administrators, and superusers can create or modify reports.
        </div>
      )}

      {!reportId && !canManage && !loading && (
        <p className="text-sm text-gray-600">
          No radiology report has been created for this order yet.
        </p>
      )}

      <div>
        <label className="mb-2 block font-semibold" htmlFor="radiology-findings">
          Findings
        </label>
        <textarea
          id="radiology-findings"
          rows={6}
          disabled={!isEditable || loading}
          className="w-full rounded-lg border p-3 disabled:bg-gray-100 disabled:text-gray-600"
          value={report.findings}
          onChange={(event) => update("findings", event.target.value)}
        />
      </div>

      <div>
        <label className="mb-2 block font-semibold" htmlFor="radiology-impression">
          Impression
        </label>
        <textarea
          id="radiology-impression"
          rows={4}
          disabled={!isEditable || loading}
          className="w-full rounded-lg border p-3 disabled:bg-gray-100 disabled:text-gray-600"
          value={report.impression}
          onChange={(event) => update("impression", event.target.value)}
        />
      </div>

      <div>
        <label
          className="mb-2 block font-semibold"
          htmlFor="radiology-recommendation"
        >
          Recommendation
        </label>
        <textarea
          id="radiology-recommendation"
          rows={4}
          disabled={!isEditable || loading}
          className="w-full rounded-lg border p-3 disabled:bg-gray-100 disabled:text-gray-600"
          value={report.recommendation}
          onChange={(event) => update("recommendation", event.target.value)}
        />
      </div>

      {canManage && !isVerified && (
        <div className="flex flex-wrap justify-end gap-4">
          {isDraft && (
            <>
              <button
                type="button"
                disabled={loading}
                onClick={() => void saveReport("Draft")}
                className="rounded-lg border px-6 py-3 disabled:opacity-50"
              >
                Save Draft
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => void saveReport("Final")}
                className="rounded-lg bg-blue-700 px-6 py-3 text-white disabled:opacity-50"
              >
                Finalize Report
              </button>
            </>
          )}

          {isFinal && (
            <>
              <button
                type="button"
                disabled={loading}
                onClick={() => void saveReport("Final")}
                className="rounded-lg border px-6 py-3 disabled:opacity-50"
              >
                Save Final Report
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => void verifyReport()}
                className="rounded-lg bg-green-700 px-6 py-3 text-white disabled:opacity-50"
              >
                Verify Report
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
