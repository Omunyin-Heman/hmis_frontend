"use client";

import { useEffect, useState } from "react";
import {
  Brain,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

import { fetchWithAuth } from "@/app/lib/api";

interface Props {
  patientId: number;
}

interface AIResult {
  recommendation?: unknown;
  risk?: unknown;
  alerts?: unknown;
  differentials?: unknown;
  explanation?: unknown;
}

export default function AIClinicalSummary({
  patientId,
}: Props) {
  const [result, setResult] = useState<AIResult | null>(
    null
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(
    null
  );

  useEffect(() => {
    loadSummary();
  }, [patientId]);

  async function loadSummary() {
    try {
      setLoading(true);
      setError(null);

      const data = await fetchWithAuth(
        `/ai/patient/${patientId}/decision/`
      );

      setResult(data);
    } catch (err) {
      console.error(
        "Failed to load AI clinical summary:",
        err
      );

      setError(
        "AI clinical summary could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }

  function formatValue(value: unknown): string {
    if (value === null || value === undefined) {
      return "";
    }

    if (typeof value === "string") {
      return value;
    }

    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-purple-200 bg-purple-50 p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <Loader2
            className="animate-spin text-purple-600"
            size={22}
          />

          <div>
            <h2 className="font-semibold text-purple-900">
              AI Clinical Summary
            </h2>

            <p className="text-sm text-purple-700">
              Analyzing patient clinical information...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-orange-200 bg-orange-50 p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="mt-0.5 text-orange-600"
            size={22}
          />

          <div className="flex-1">
            <h2 className="font-semibold text-orange-900">
              AI Clinical Summary
            </h2>

            <p className="mt-1 text-sm text-orange-700">
              {error}
            </p>

            <button
              type="button"
              onClick={loadSummary}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return null;
  }

  const recommendation = formatValue(
    result.recommendation
  );

  const explanation = formatValue(
    result.explanation
  );

  const risk = formatValue(result.risk);

  const alerts = formatValue(result.alerts);

  const differentials = formatValue(
    result.differentials
  );

  return (
    <div className="rounded-2xl border border-purple-200 bg-white shadow-sm">
      <div className="border-b border-purple-100 bg-purple-50 p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-purple-600 p-2 text-white">
            <Brain size={22} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              AI Clinical Summary
            </h2>

            <p className="text-sm text-slate-500">
              AI-assisted analysis of the patient's
              clinical record
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-5 p-6">
        {recommendation && (
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-purple-700">
              Recommendation
            </h3>

            <div className="mt-2 rounded-xl bg-purple-50 p-4">
              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {recommendation}
              </p>
            </div>
          </section>
        )}

        {explanation && (
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
              Clinical Explanation
            </h3>

            <div className="mt-2 rounded-xl bg-slate-50 p-4">
              <pre className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {explanation}
              </pre>
            </div>
          </section>
        )}

        {risk && (
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
              Risk Assessment
            </h3>

            <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <pre className="whitespace-pre-wrap text-sm text-slate-700">
                {risk}
              </pre>
            </div>
          </section>
        )}

        {alerts && (
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
              Clinical Alerts
            </h3>

            <div className="mt-2 rounded-xl border border-orange-200 bg-orange-50 p-4">
              <pre className="whitespace-pre-wrap text-sm text-slate-700">
                {alerts}
              </pre>
            </div>
          </section>
        )}

        {differentials && (
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
              Differential Considerations
            </h3>

            <div className="mt-2 rounded-xl border border-blue-200 bg-blue-50 p-4">
              <pre className="whitespace-pre-wrap text-sm text-slate-700">
                {differentials}
              </pre>
            </div>
          </section>
        )}

        <div className="border-t border-slate-200 pt-4">
          <p className="text-xs text-slate-500">
            AI-generated information is intended to
            support, not replace, clinical judgment.
          </p>
        </div>
      </div>
    </div>
  );
}