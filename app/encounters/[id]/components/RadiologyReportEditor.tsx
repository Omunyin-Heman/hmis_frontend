"use client";

import { useEffect, useState } from "react";

import {
  getRadiologyOrder,
  createRadiologyReport,
  updateRadiologyReport,
} from "@/app/lib/api";

interface Props {
  orderId: number;
}

type ReportStatus = "Draft" | "Final" | "Verified";

export default function RadiologyReportEditor({
  orderId,
}: Props) {
  const [loading, setLoading] = useState(false);

  const [reportId, setReportId] = useState<number | null>(null);

  const [report, setReport] = useState<{
    findings: string;
    impression: string;
    recommendation: string;
    status: ReportStatus;
  }>({
    findings: "",
    impression: "",
    recommendation: "",
    status: "Draft",
  });

  useEffect(() => {
    loadReport();
  }, [orderId]);

  async function loadReport() {
    try {
      const order = await getRadiologyOrder(orderId);

      if (order.report) {
        setReportId(order.report.id);

        setReport({
          findings: order.report.findings ?? "",
          impression: order.report.impression ?? "",
          recommendation: order.report.recommendation ?? "",
          status: order.report.status ?? "Draft",
        });
      } else {
        setReportId(null);

        setReport({
          findings: "",
          impression: "",
          recommendation: "",
          status: "Draft",
        });
      }
    } catch (err) {
      console.error(err);
    }
  }

  function update(
    field: "findings" | "impression" | "recommendation",
    value: string
  ) {
    setReport((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function ensureDraftReport() {
    if (reportId) {
      return reportId;
    }

    const created = await createRadiologyReport({
      order: orderId,
      findings: report.findings,
      impression: report.impression,
      recommendation: report.recommendation,
      status: "Draft",
    });

    setReportId(created.id);

    return created.id;
  }

  async function saveDraft() {
    try {
      setLoading(true);

      const id = await ensureDraftReport();

      await updateRadiologyReport(id, {
        findings: report.findings,
        impression: report.impression,
        recommendation: report.recommendation,
        status: "Draft",
      });

      alert("Draft saved.");

      await loadReport();
    } catch (err) {
      console.error(err);

      alert(
        err instanceof Error
          ? err.message
          : "Unable to save draft."
      );
    } finally {
      setLoading(false);
    }
  }

  async function finalizeReport() {
    try {
      setLoading(true);

      const id = await ensureDraftReport();

      await updateRadiologyReport(id, {
        findings: report.findings,
        impression: report.impression,
        recommendation: report.recommendation,
        status: "Final",
      });

      alert("Report finalized and sent for verification.");

      await loadReport();
    } catch (err) {
      console.error(err);

      alert(
        err instanceof Error
          ? err.message
          : "Unable to finalize report."
      );
    } finally {
      setLoading(false);
    }
  }

  async function verifyReport() {
    try {
      setLoading(true);

      if (!reportId) {
        alert("There is no report to verify.");
        return;
      }

      await updateRadiologyReport(reportId, {
        status: "Verified",
      });

      alert("Report verified.");

      await loadReport();
    } catch (err) {
      console.error(err);

      alert(
        err instanceof Error
          ? err.message
          : "Unable to verify report."
      );
    } finally {
      setLoading(false);
    }
  }

  const isDraft = report.status === "Draft";
  const isFinal = report.status === "Final";
  const isVerified = report.status === "Verified";

  return (
    <div className="rounded-xl border bg-white p-6 space-y-6">

      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold">
          Radiology Report
        </h2>

        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            isDraft
              ? "bg-gray-100 text-gray-700"
              : isFinal
                ? "bg-yellow-100 text-yellow-800"
                : "bg-green-100 text-green-800"
          }`}
        >
          {report.status}
        </span>
      </div>

      {isVerified && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          This report has been verified and is now read-only.
        </div>
      )}

      <div>
        <label className="font-semibold block mb-2">
          Findings
        </label>

        <textarea
          rows={6}
          disabled={isVerified || loading}
          className="w-full rounded-lg border p-3 disabled:bg-gray-100 disabled:text-gray-600"
          value={report.findings}
          onChange={(e) =>
            update("findings", e.target.value)
          }
        />
      </div>

      <div>
        <label className="font-semibold block mb-2">
          Impression
        </label>

        <textarea
          rows={4}
          disabled={isVerified || loading}
          className="w-full rounded-lg border p-3 disabled:bg-gray-100 disabled:text-gray-600"
          value={report.impression}
          onChange={(e) =>
            update("impression", e.target.value)
          }
        />
      </div>

      <div>
        <label className="font-semibold block mb-2">
          Recommendation
        </label>

        <textarea
          rows={4}
          disabled={isVerified || loading}
          className="w-full rounded-lg border p-3 disabled:bg-gray-100 disabled:text-gray-600"
          value={report.recommendation}
          onChange={(e) =>
            update("recommendation", e.target.value)
          }
        />
      </div>

      <div className="flex gap-4 justify-end">

        {isDraft && (
          <>
            <button
              type="button"
              disabled={loading}
              onClick={saveDraft}
              className="rounded-lg border px-6 py-3 disabled:opacity-50"
            >
              Save Draft
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={finalizeReport}
              className="rounded-lg bg-blue-700 px-6 py-3 text-white disabled:opacity-50"
            >
              Finalize Report
            </button>
          </>
        )}

        {isFinal && (
          <button
            type="button"
            disabled={loading}
            onClick={verifyReport}
            className="rounded-lg bg-green-700 px-6 py-3 text-white disabled:opacity-50"
          >
            Verify Report
          </button>
        )}

      </div>

    </div>
  );
}