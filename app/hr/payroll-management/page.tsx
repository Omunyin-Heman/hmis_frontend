"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Eye,
  FileText,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  TrendingDown,
  Users,
  Wallet,
  X,
  XCircle,
} from "lucide-react";

import DashboardLayout from "@/app/components/layout/DashboardLayout";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const PAYROLL_RUNS_URL = `${API_BASE}/hr/payroll-runs/`;
const PAYROLL_ITEMS_URL = `${API_BASE}/hr/payroll-items/`;

const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

type PayrollStatus =
  | "DRAFT"
  | "PROCESSING"
  | "APPROVED"
  | "PAID"
  | "CANCELLED";

type PayrollRun = {
  id: number;
  month: number;
  year: number;
  reference?: string | null;

  total_employees: number;
  gross_payroll: string | number;
  total_deductions: string | number;
  net_payroll: string | number;

  status: PayrollStatus;

  generated_at?: string | null;
  approved_at?: string | null;
  paid_at?: string | null;

  items?: PayrollItem[];
};

type PayrollItem = {
  id: number;
  payroll_run: number;
  staff: number;
  staff_name?: string | null;

  basic_salary: string | number;
  house_allowance: string | number;
  medical_allowance: string | number;
  transport_allowance: string | number;

  gross_salary: string | number;
  deductions: string | number;
  net_salary: string | number;

  payslip?: number | null;
  payment_status: "PENDING" | "PAID";

  created_at?: string | null;
};

type GenerateForm = {
  month: number;
  year: number;
};

function money(value: string | number | null | undefined) {
  const amount = Number(value || 0);

  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function monthName(month: number) {
  return (
    MONTHS.find((item) => item.value === Number(month))?.label ||
    String(month)
  );
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getStatusClasses(status: PayrollStatus) {
  switch (status) {
    case "DRAFT":
      return "bg-amber-50 text-amber-700 ring-amber-200";

    case "PROCESSING":
      return "bg-blue-50 text-blue-700 ring-blue-200";

    case "APPROVED":
      return "bg-purple-50 text-purple-700 ring-purple-200";

    case "PAID":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";

    case "CANCELLED":
      return "bg-red-50 text-red-700 ring-red-200";

    default:
      return "bg-slate-50 text-slate-700 ring-slate-200";
  }
}

function getStatusLabel(status: PayrollStatus) {
  switch (status) {
    case "DRAFT":
      return "Draft";

    case "PROCESSING":
      return "Processing";

    case "APPROVED":
      return "Approved";

    case "PAID":
      return "Paid";

    case "CANCELLED":
      return "Cancelled";

    default:
      return status;
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  const possibleKeys = [
    "access",
    "access_token",
    "accessToken",
    "token",
  ];

  for (const key of possibleKeys) {
    const value = localStorage.getItem(key);

    if (value) {
      return value;
    }
  }

  return null;
}

function buildHeaders() {
  const headers = new Headers();

  headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");

  const token = getToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return headers;
}

async function parseResponse(response: Response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

function extractErrorMessage(data: unknown, fallback: string) {
  if (!data) {
    return fallback;
  }

  if (typeof data === "string") {
    return data || fallback;
  }

  if (typeof data === "object") {
    const object = data as Record<string, unknown>;

    if (typeof object.detail === "string") {
      return object.detail;
    }

    if (typeof object.message === "string") {
      return object.message;
    }

    if (typeof object.error === "string") {
      return object.error;
    }

    try {
      return JSON.stringify(data);
    } catch {
      return fallback;
    }
  }

  return fallback;
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: typeof Users;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>

          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function LoadingTable() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="animate-pulse">
        <div className="h-14 border-b border-slate-200 bg-slate-50" />

        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="grid grid-cols-7 gap-4 border-b border-slate-100 px-6 py-5"
          >
            {Array.from({ length: 7 }).map((__, cell) => (
              <div
                key={cell}
                className="h-4 rounded bg-slate-100"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PayrollManagementPage() {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [search, setSearch] = useState("");

  const [generateModal, setGenerateModal] = useState(false);

  const [detailsTarget, setDetailsTarget] =
    useState<PayrollRun | null>(null);

  const [actionTarget, setActionTarget] =
    useState<PayrollRun | null>(null);

  const [actionType, setActionType] = useState<
    "approve" | "mark-paid" | "cancel" | null
  >(null);

  const [items, setItems] = useState<PayrollItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(false);

  const [form, setForm] = useState<GenerateForm>({
    month: currentMonth,
    year: currentYear,
  });

  const fetchPayrollRuns = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(PAYROLL_RUNS_URL, {
        method: "GET",
        headers: buildHeaders(),
        cache: "no-store",
      });

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          extractErrorMessage(
            data,
            "Unable to load payroll runs."
          )
        );
      }

      const results = Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
          ? data.results
          : [];

      setPayrollRuns(results);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load payroll runs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayrollRuns();
  }, [fetchPayrollRuns]);

  const fetchPayrollItems = useCallback(
    async (payrollRunId: number) => {
      setItemsLoading(true);
      setItems([]);
      setFormError("");

      try {
        const response = await fetch(
          `${PAYROLL_ITEMS_URL}?payroll_run=${payrollRunId}`,
          {
            method: "GET",
            headers: buildHeaders(),
            cache: "no-store",
          }
        );

        const data = await parseResponse(response);

        if (!response.ok) {
          throw new Error(
            extractErrorMessage(
              data,
              "Unable to load payroll items."
            )
          );
        }

        const results = Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : [];

        setItems(results);
      } catch (err) {
        setFormError(
          err instanceof Error
            ? err.message
            : "Unable to load payroll items."
        );
      } finally {
        setItemsLoading(false);
      }
    },
    []
  );

  const openDetails = async (run: PayrollRun) => {
    setDetailsTarget(run);
    await fetchPayrollItems(run.id);
  };

  const closeDetails = () => {
    if (itemsLoading) return;

    setDetailsTarget(null);
    setItems([]);
    setFormError("");
  };

  const openGenerateModal = () => {
    setFormError("");

    setForm({
      month: currentMonth,
      year: currentYear,
    });

    setGenerateModal(true);
  };

  const closeGenerateModal = () => {
    if (saving) return;

    setGenerateModal(false);
    setFormError("");
  };

  const submitGeneratePayroll = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setFormError("");
    setSaving(true);

    try {
      const response = await fetch(
        `${PAYROLL_RUNS_URL}generate/`,
        {
          method: "POST",
          headers: buildHeaders(),
          body: JSON.stringify({
            month: Number(form.month),
            year: Number(form.year),
          }),
        }
      );

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          extractErrorMessage(
            data,
            "Unable to generate payroll."
          )
        );
      }

      setGenerateModal(false);

      await fetchPayrollRuns();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to generate payroll."
      );
    } finally {
      setSaving(false);
    }
  };

  const openActionModal = (
    run: PayrollRun,
    type: "approve" | "mark-paid" | "cancel"
  ) => {
    setActionTarget(run);
    setActionType(type);
    setFormError("");
  };

  const closeActionModal = () => {
    if (saving) return;

    setActionTarget(null);
    setActionType(null);
    setFormError("");
  };

  const executePayrollAction = async () => {
    if (!actionTarget || !actionType) {
      return;
    }

    setSaving(true);
    setFormError("");

    let endpoint = "";

    if (actionType === "approve") {
      endpoint = "approve/";
    }

    if (actionType === "mark-paid") {
      endpoint = "mark-paid/";
    }

    if (actionType === "cancel") {
      endpoint = "cancel/";
    }

    try {
      const response = await fetch(
        `${PAYROLL_RUNS_URL}${actionTarget.id}/${endpoint}`,
        {
          method: "POST",
          headers: buildHeaders(),
          body: JSON.stringify({}),
        }
      );

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          extractErrorMessage(
            data,
            "Unable to update payroll status."
          )
        );
      }

      closeActionModal();

      await fetchPayrollRuns();

      if (detailsTarget?.id === actionTarget.id) {
        const updatedRun =
          data as PayrollRun;

        setDetailsTarget(updatedRun);

        await fetchPayrollItems(updatedRun.id);
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to update payroll status."
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredPayrollRuns = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return payrollRuns;
    }

    return payrollRuns.filter((run) => {
      const period = `${monthName(run.month)} ${run.year}`;
      const reference = run.reference || "";
      const status = getStatusLabel(run.status);

      return (
        period.toLowerCase().includes(query) ||
        reference.toLowerCase().includes(query) ||
        status.toLowerCase().includes(query) ||
        String(run.total_employees).includes(query)
      );
    });
  }, [payrollRuns, search]);

  const statistics = useMemo(() => {
    return {
      totalRuns: payrollRuns.length,

      draftRuns: payrollRuns.filter(
        (run) => run.status === "DRAFT"
      ).length,

      approvedRuns: payrollRuns.filter(
        (run) => run.status === "APPROVED"
      ).length,

      paidRuns: payrollRuns.filter(
        (run) => run.status === "PAID"
      ).length,

      cancelledRuns: payrollRuns.filter(
        (run) => run.status === "CANCELLED"
      ).length,

      totalEmployees: payrollRuns.reduce(
        (total, run) =>
          total + Number(run.total_employees || 0),
        0
      ),

      grossPayroll: payrollRuns.reduce(
        (total, run) =>
          total + Number(run.gross_payroll || 0),
        0
      ),

      deductions: payrollRuns.reduce(
        (total, run) =>
          total + Number(run.total_deductions || 0),
        0
      ),

      netPayroll: payrollRuns.reduce(
        (total, run) =>
          total + Number(run.net_payroll || 0),
        0
      ),
    };
  }, [payrollRuns]);

  const actionTitle =
    actionType === "approve"
      ? "Approve Payroll?"
      : actionType === "mark-paid"
        ? "Mark Payroll as Paid?"
        : "Cancel Payroll?";

  const actionDescription =
    actionType === "approve"
      ? "This will approve the payroll run and allow it to be marked as paid."
      : actionType === "mark-paid"
        ? "This will mark the payroll run as paid and update all payroll items to PAID."
        : "This will cancel the payroll run. Cancelled payroll cannot be approved or marked as paid.";

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">

        {/* ======================================================
            PAGE HEADER
        ====================================================== */}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <div className="flex items-center gap-3">

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Wallet size={24} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  Payroll Management
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Generate, review, approve and process staff payroll.
                </p>
              </div>

            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            <button
              type="button"
              onClick={fetchPayrollRuns}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />

              Refresh
            </button>

            <button
              type="button"
              onClick={openGenerateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus size={18} />

              Generate Payroll
            </button>

          </div>
        </div>

        {/* ======================================================
            ERROR
        ====================================================== */}

        {error && (
          <div className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">

            <div className="flex items-center gap-2">
              <AlertCircle size={17} />

              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={() => setError("")}
              className="font-bold text-red-500 hover:text-red-700"
            >
              <X size={17} />
            </button>

          </div>
        )}

        {/* ======================================================
            STATISTICS
        ====================================================== */}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Payroll Runs"
            value={String(statistics.totalRuns)}
            subtitle="Generated payroll periods"
            icon={FileText}
            iconClass="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Employees Processed"
            value={String(statistics.totalEmployees)}
            subtitle="Across payroll runs"
            icon={Users}
            iconClass="bg-purple-50 text-purple-600"
          />

          <StatCard
            title="Gross Payroll"
            value={money(statistics.grossPayroll)}
            subtitle="Combined gross payroll"
            icon={Banknote}
            iconClass="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Net Payroll"
            value={money(statistics.netPayroll)}
            subtitle="Combined net payroll"
            icon={Wallet}
            iconClass="bg-indigo-50 text-indigo-600"
          />

        </div>

        {/* ======================================================
            STATUS SUMMARY
        ====================================================== */}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-5">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Clock3 size={19} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Draft
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {statistics.draftRuns}
                </p>
              </div>

            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <ShieldCheck size={19} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Approved
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {statistics.approvedRuns}
                </p>
              </div>

            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={19} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Paid
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {statistics.paidRuns}
                </p>
              </div>

            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <XCircle size={19} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Cancelled
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {statistics.cancelledRuns}
                </p>
              </div>

            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <TrendingDown size={19} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Deductions
                </p>

                <p className="mt-1 text-lg font-bold text-slate-900">
                  {money(statistics.deductions)}
                </p>
              </div>

            </div>
          </div>

        </div>

        {/* ======================================================
            SEARCH
        ====================================================== */}

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

          <div className="relative max-w-xl">

            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search payroll period, reference, status..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />

          </div>

          {search && (
            <div className="mt-3 border-t border-slate-100 pt-3">

              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredPayrollRuns.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {payrollRuns.length}
                </span>{" "}
                payroll runs
              </p>

            </div>
          )}

        </div>

        {/* ======================================================
            PAYROLL REGISTER
        ====================================================== */}

        {loading ? (
          <LoadingTable />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h2 className="font-bold text-slate-800">
                  Payroll Register
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {filteredPayrollRuns.length} payroll run
                  {filteredPayrollRuns.length === 1 ? "" : "s"} displayed
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Wallet
                  size={15}
                  className="text-blue-500"
                />

                Monthly payroll processing
              </div>

            </div>

            {filteredPayrollRuns.length === 0 ? (
              <div className="px-6 py-16 text-center">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Wallet size={26} />
                </div>

                <h3 className="mt-4 font-semibold text-slate-800">
                  No payroll runs found
                </h3>

                <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                  {search
                    ? "No payroll runs match your search."
                    : "No payroll has been generated yet."}
                </p>

                {search ? (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Clear search
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={openGenerateModal}
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Generate first payroll
                  </button>
                )}

              </div>
            ) : (
              <div className="overflow-x-auto">

                <table className="min-w-[1250px] w-full text-left text-sm">

                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">

                    <tr>

                      <th className="px-6 py-4 font-semibold">
                        Payroll Period
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Employees
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Gross Payroll
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Deductions
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Net Payroll
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Status
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Generated
                      </th>

                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>

                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {filteredPayrollRuns.map((run) => (

                      <tr
                        key={run.id}
                        className="transition hover:bg-slate-50"
                      >

                        {/* PERIOD */}

                        <td className="px-6 py-4">

                          <div>
                            <p className="font-semibold text-slate-800">
                              {monthName(run.month)}
                            </p>

                            <p className="mt-0.5 text-xs text-slate-500">
                              {run.year}
                            </p>

                            {run.reference && (
                              <p className="mt-1 text-[11px] font-medium text-blue-600">
                                {run.reference}
                              </p>
                            )}
                          </div>

                        </td>

                        {/* EMPLOYEES */}

                        <td className="px-6 py-4">

                          <div className="flex items-center gap-2">

                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                              <Users size={15} />
                            </div>

                            <span className="font-semibold text-slate-700">
                              {run.total_employees}
                            </span>

                          </div>

                        </td>

                        {/* GROSS */}

                        <td className="px-6 py-4 font-semibold text-slate-700">
                          {money(run.gross_payroll)}
                        </td>

                        {/* DEDUCTIONS */}

                        <td className="px-6 py-4 font-semibold text-red-600">
                          {money(run.total_deductions)}
                        </td>

                        {/* NET */}

                        <td className="px-6 py-4">

                          <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                            {money(run.net_payroll)}
                          </span>

                        </td>

                        {/* STATUS */}

                        <td className="px-6 py-4">

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${getStatusClasses(
                              run.status
                            )}`}
                          >

                            {run.status === "PAID" && (
                              <CheckCircle2 size={13} />
                            )}

                            {run.status === "APPROVED" && (
                              <ShieldCheck size={13} />
                            )}

                            {run.status === "DRAFT" && (
                              <Clock3 size={13} />
                            )}

                            {run.status === "PROCESSING" && (
                              <RefreshCw
                                size={13}
                                className="animate-spin"
                              />
                            )}

                            {run.status === "CANCELLED" && (
                              <XCircle size={13} />
                            )}

                            {getStatusLabel(run.status)}

                          </span>

                        </td>

                        {/* GENERATED */}

                        <td className="px-6 py-4 text-xs text-slate-500">
                          {formatDate(run.generated_at)}
                        </td>

                        {/* ACTIONS */}

                        <td className="px-6 py-4">

                          <div className="flex justify-end gap-2">

                            {/* VIEW */}

                            <button
                              type="button"
                              onClick={() => openDetails(run)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                              title="View payroll"
                            >
                              <Eye size={16} />
                            </button>

                            {/* APPROVE */}

                            {run.status === "DRAFT" && (
                              <button
                                type="button"
                                onClick={() =>
                                  openActionModal(
                                    run,
                                    "approve"
                                  )
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-purple-200 hover:bg-purple-50 hover:text-purple-600"
                                title="Approve payroll"
                              >
                                <ShieldCheck size={16} />
                              </button>
                            )}

                            {/* MARK PAID */}

                            {run.status === "APPROVED" && (
                              <button
                                type="button"
                                onClick={() =>
                                  openActionModal(
                                    run,
                                    "mark-paid"
                                  )
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600"
                                title="Mark payroll as paid"
                              >
                                <CheckCircle2 size={16} />
                              </button>
                            )}

                            {/* CANCEL */}

                            {(run.status === "DRAFT" ||
                              run.status === "PROCESSING") && (
                              <button
                                type="button"
                                onClick={() =>
                                  openActionModal(
                                    run,
                                    "cancel"
                                  )
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                title="Cancel payroll"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>
            )}

          </div>
        )}

        {/* ======================================================
            GENERATE PAYROLL MODAL
        ====================================================== */}

        {generateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Generate Payroll
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Create a payroll run for the selected month.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeGenerateModal}
                  disabled={saving}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
                >
                  <X size={19} />
                </button>

              </div>

              <form onSubmit={submitGeneratePayroll}>

                <div className="space-y-5 px-6 py-6">

                  {formError && (
                    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">

                      <AlertCircle
                        size={17}
                        className="mt-0.5 shrink-0"
                      />

                      <span>{formError}</span>

                    </div>
                  )}

                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">

                    <div className="flex items-start gap-3">

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                        <Play size={17} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-blue-900">
                          Automatic payroll generation
                        </p>

                        <p className="mt-1 text-xs leading-5 text-blue-700">
                          The system will process active staff with configured
                          salary structures and active deductions.
                        </p>
                      </div>

                    </div>

                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                    {/* MONTH */}

                    <div>

                      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Payroll Month
                        <span className="ml-1 text-red-500">
                          *
                        </span>
                      </label>

                      <div className="relative">

                        <select
                          value={form.month}
                          onChange={(event) =>
                            setForm((current) => ({
                              ...current,
                              month: Number(
                                event.target.value
                              ),
                            }))
                          }
                          disabled={saving}
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                        >

                          {MONTHS.map((month) => (
                            <option
                              key={month.value}
                              value={month.value}
                            >
                              {month.label}
                            </option>
                          ))}

                        </select>

                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                      </div>

                    </div>

                    {/* YEAR */}

                    <div>

                      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Payroll Year
                        <span className="ml-1 text-red-500">
                          *
                        </span>
                      </label>

                      <input
                        type="number"
                        min="2000"
                        max="2100"
                        value={form.year}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            year: Number(
                              event.target.value
                            ),
                          }))
                        }
                        disabled={saving}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                      />

                    </div>

                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Selected period
                    </p>

                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {monthName(form.month)} {form.year}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      A duplicate payroll run for the same facility,
                      month and year will be rejected by the backend.
                    </p>

                  </div>

                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">

                  <button
                    type="button"
                    onClick={closeGenerateModal}
                    disabled={saving}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >

                    {saving ? (
                      <RefreshCw
                        size={16}
                        className="animate-spin"
                      />
                    ) : (
                      <Play size={16} />
                    )}

                    {saving
                      ? "Generating..."
                      : "Generate Payroll"}

                  </button>

                </div>

              </form>

            </div>

          </div>
        )}

        {/* ======================================================
            PAYROLL DETAILS MODAL
        ====================================================== */}

        {detailsTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

            <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

              <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-5">

                <div>

                  <div className="flex flex-wrap items-center gap-3">

                    <h2 className="text-lg font-bold text-slate-900">
                      {monthName(detailsTarget.month)}{" "}
                      {detailsTarget.year} Payroll
                    </h2>

                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ${getStatusClasses(
                        detailsTarget.status
                      )}`}
                    >
                      {getStatusLabel(detailsTarget.status)}
                    </span>

                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    {detailsTarget.reference ||
                      `Payroll Run #${detailsTarget.id}`}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={closeDetails}
                  disabled={itemsLoading}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
                >
                  <X size={19} />
                </button>

              </div>

              <div className="min-h-0 flex-1 overflow-y-auto">

                {/* SUMMARY */}

                <div className="grid grid-cols-1 gap-4 border-b border-slate-200 bg-slate-50 px-6 py-5 sm:grid-cols-2 lg:grid-cols-4">

                  <div className="rounded-xl border border-slate-200 bg-white p-4">

                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Employees
                    </p>

                    <p className="mt-1 text-xl font-bold text-slate-900">
                      {detailsTarget.total_employees}
                    </p>

                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4">

                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Gross Payroll
                    </p>

                    <p className="mt-1 text-xl font-bold text-slate-900">
                      {money(detailsTarget.gross_payroll)}
                    </p>

                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4">

                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Deductions
                    </p>

                    <p className="mt-1 text-xl font-bold text-red-600">
                      {money(detailsTarget.total_deductions)}
                    </p>

                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4">

                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Net Payroll
                    </p>

                    <p className="mt-1 text-xl font-bold text-emerald-600">
                      {money(detailsTarget.net_payroll)}
                    </p>

                  </div>

                </div>

                {/* TIMELINE */}

                <div className="border-b border-slate-200 px-6 py-5">

                  <h3 className="text-sm font-bold text-slate-800">
                    Payroll Timeline
                  </h3>

                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">

                    <div className="rounded-xl border border-slate-200 p-4">

                      <p className="text-xs font-semibold text-slate-500">
                        Generated
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {formatDate(detailsTarget.generated_at)}
                      </p>

                    </div>

                    <div className="rounded-xl border border-slate-200 p-4">

                      <p className="text-xs font-semibold text-slate-500">
                        Approved
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {formatDate(detailsTarget.approved_at)}
                      </p>

                    </div>

                    <div className="rounded-xl border border-slate-200 p-4">

                      <p className="text-xs font-semibold text-slate-500">
                        Paid
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {formatDate(detailsTarget.paid_at)}
                      </p>

                    </div>

                  </div>

                </div>

                {/* ITEMS */}

                <div className="px-6 py-5">

                  <div className="mb-4 flex items-center justify-between">

                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        Payroll Items
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Staff-level payroll breakdown.
                      </p>
                    </div>

                    <span className="text-xs font-semibold text-slate-500">
                      {items.length} item
                      {items.length === 1 ? "" : "s"}
                    </span>

                  </div>

                  {itemsLoading ? (
                    <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 py-12">

                      <div className="flex items-center gap-2 text-sm text-slate-500">

                        <RefreshCw
                          size={17}
                          className="animate-spin"
                        />

                        Loading payroll items...

                      </div>

                    </div>
                  ) : formError ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                      {formError}
                    </div>
                  ) : items.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-10 text-center">

                      <FileText
                        size={28}
                        className="mx-auto text-slate-400"
                      />

                      <p className="mt-3 text-sm font-semibold text-slate-700">
                        No payroll items found
                      </p>

                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-slate-200">

                      <table className="min-w-[1100px] w-full text-left text-sm">

                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">

                          <tr>

                            <th className="px-5 py-3 font-semibold">
                              Staff
                            </th>

                            <th className="px-5 py-3 font-semibold">
                              Basic
                            </th>

                            <th className="px-5 py-3 font-semibold">
                              House
                            </th>

                            <th className="px-5 py-3 font-semibold">
                              Medical
                            </th>

                            <th className="px-5 py-3 font-semibold">
                              Transport
                            </th>

                            <th className="px-5 py-3 font-semibold">
                              Gross
                            </th>

                            <th className="px-5 py-3 font-semibold">
                              Deductions
                            </th>

                            <th className="px-5 py-3 font-semibold">
                              Net
                            </th>

                            <th className="px-5 py-3 font-semibold">
                              Payment
                            </th>

                          </tr>

                        </thead>

                        <tbody className="divide-y divide-slate-100">

                          {items.map((item) => (

                            <tr
                              key={item.id}
                              className="hover:bg-slate-50"
                            >

                              <td className="px-5 py-4">

                                <div className="flex items-center gap-3">

                                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600">
                                    {(item.staff_name ||
                                      "ST")
                                      .slice(0, 2)
                                      .toUpperCase()}
                                  </div>

                                  <div>
                                    <p className="font-semibold text-slate-800">
                                      {item.staff_name ||
                                        `Staff #${item.staff}`}
                                    </p>

                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                      Item #{item.id}
                                    </p>
                                  </div>

                                </div>

                              </td>

                              <td className="px-5 py-4 text-slate-700">
                                {money(item.basic_salary)}
                              </td>

                              <td className="px-5 py-4 text-slate-700">
                                {money(item.house_allowance)}
                              </td>

                              <td className="px-5 py-4 text-slate-700">
                                {money(item.medical_allowance)}
                              </td>

                              <td className="px-5 py-4 text-slate-700">
                                {money(item.transport_allowance)}
                              </td>

                              <td className="px-5 py-4 font-semibold text-slate-800">
                                {money(item.gross_salary)}
                              </td>

                              <td className="px-5 py-4 font-semibold text-red-600">
                                {money(item.deductions)}
                              </td>

                              <td className="px-5 py-4">

                                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                                  {money(item.net_salary)}
                                </span>

                              </td>

                              <td className="px-5 py-4">

                                {item.payment_status === "PAID" ? (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                                    <CheckCircle2 size={13} />
                                    Paid
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-200">
                                    <Clock3 size={13} />
                                    Pending
                                  </span>
                                )}

                              </td>

                            </tr>

                          ))}

                        </tbody>

                      </table>

                    </div>
                  )}

                </div>

              </div>

              {/* DETAILS FOOTER */}

              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">

                <div className="text-xs text-slate-500">
                  Payroll lifecycle:
                  <span className="ml-1 font-semibold text-slate-700">
                    Draft → Approved → Paid
                  </span>
                </div>

                <div className="flex flex-wrap justify-end gap-2">

                  {detailsTarget.status === "DRAFT" && (
                    <button
                      type="button"
                      onClick={() =>
                        openActionModal(
                          detailsTarget,
                          "approve"
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
                    >
                      <ShieldCheck size={16} />
                      Approve Payroll
                    </button>
                  )}

                  {detailsTarget.status === "APPROVED" && (
                    <button
                      type="button"
                      onClick={() =>
                        openActionModal(
                          detailsTarget,
                          "mark-paid"
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={16} />
                      Mark as Paid
                    </button>
                  )}

                  {(detailsTarget.status === "DRAFT" ||
                    detailsTarget.status === "PROCESSING") && (
                    <button
                      type="button"
                      onClick={() =>
                        openActionModal(
                          detailsTarget,
                          "cancel"
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      <XCircle size={16} />
                      Cancel Payroll
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={closeDetails}
                    disabled={itemsLoading}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Close
                  </button>

                </div>

              </div>

            </div>

          </div>
        )}

        {/* ======================================================
            ACTION CONFIRMATION MODAL
        ====================================================== */}

        {actionTarget && actionType && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                  actionType === "cancel"
                    ? "bg-red-50 text-red-600"
                    : actionType === "mark-paid"
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-purple-50 text-purple-600"
                }`}
              >

                {actionType === "cancel" ? (
                  <XCircle size={22} />
                ) : actionType === "mark-paid" ? (
                  <CheckCircle2 size={22} />
                ) : (
                  <ShieldCheck size={22} />
                )}

              </div>

              <h2 className="mt-4 text-lg font-bold text-slate-900">
                {actionTitle}
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {actionDescription}
              </p>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">

                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Payroll
                </p>

                <p className="mt-1 font-bold text-slate-800">
                  {monthName(actionTarget.month)}{" "}
                  {actionTarget.year}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {actionTarget.total_employees} employees •{" "}
                  {money(actionTarget.net_payroll)} net payroll
                </p>

              </div>

              {formError && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">

                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{formError}</span>

                </div>
              )}

              <div className="mt-6 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={closeActionModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={executePayrollAction}
                  disabled={saving}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                    actionType === "cancel"
                      ? "bg-red-600 hover:bg-red-700"
                      : actionType === "mark-paid"
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-purple-600 hover:bg-purple-700"
                  }`}
                >

                  {saving && (
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {saving
                    ? "Processing..."
                    : actionType === "approve"
                      ? "Approve Payroll"
                      : actionType === "mark-paid"
                        ? "Mark as Paid"
                        : "Cancel Payroll"}

                </button>

              </div>

            </div>

          </div>
        )}

      </div>
    </DashboardLayout>
  );
}