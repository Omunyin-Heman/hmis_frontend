"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Search,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Wallet,
  Banknote,
  TrendingDown,
  Calculator,
  AlertCircle,
  ChevronDown,
  FileText,
  CheckCircle2,
  Clock3,
  Printer,
} from "lucide-react";

import DashboardLayout from "@/app/components/layout/DashboardLayout";

import {
  getPayslips,
  createPayslip,
  updatePayslip,
  deletePayslip,
  getStaff,
} from "@/app/lib/api";

interface Payslip {
  id: number;
  staff: number;
  staff_name?: string | null;
  month: number;
  year: number;
  basic_salary: string | number;
  allowances: string | number;
  deductions: string | number;
  net_salary: string | number;
  status: "DRAFT" | "PAID" | string;
  generated_at?: string;
}

interface StaffMember {
  id: number;
  user: number;
  staff_id: string;
  role: string;
  department?: number | null;
  phone?: string | null;
  is_active: boolean;
}

type ModalMode = "create" | "edit" | null;

interface PayslipForm {
  staff: string;
  month: string;
  year: string;
  basic_salary: string;
  allowances: string;
  deductions: string;
  status: string;
}

const CURRENT_DATE = new Date();

const EMPTY_FORM: PayslipForm = {
  staff: "",
  month: String(CURRENT_DATE.getMonth() + 1),
  year: String(CURRENT_DATE.getFullYear()),
  basic_salary: "",
  allowances: "0",
  deductions: "0",
  status: "DRAFT",
};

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

function money(value?: string | number | null) {
  const amount = Number(value || 0);

  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isNaN(amount) ? 0 : amount);
}

function numberValue(value?: string | number | null) {
  const amount = Number(value || 0);
  return Number.isNaN(amount) ? 0 : amount;
}

function monthName(month: number) {
  return (
    MONTHS.find((item) => item.value === month)?.label ||
    `Month ${month}`
  );
}

function LoadingTable() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="animate-pulse">
        <div className="h-12 bg-slate-100" />

        {[1, 2, 3, 4, 5].map((item) => (
          <div
            key={item}
            className="flex h-20 items-center gap-6 border-t border-slate-100 px-6"
          >
            <div className="h-10 w-10 rounded-xl bg-slate-200" />
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="h-4 w-28 rounded bg-slate-200" />
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="h-4 w-20 rounded bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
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
  icon: React.ElementType;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {subtitle}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

export default function PayslipsPage() {
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const router = useRouter();

  const [modalMode, setModalMode] =
    useState<ModalMode>(null);

  const [selectedPayslip, setSelectedPayslip] =
    useState<Payslip | null>(null);

  const [form, setForm] =
    useState<PayslipForm>(EMPTY_FORM);

  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] =
    useState<Payslip | null>(null);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [payslipData, staffData] =
        await Promise.all([
          getPayslips(),
          getStaff(),
        ]);

      setPayslips(
        Array.isArray(payslipData)
          ? payslipData
          : payslipData?.results || []
      );

      setStaff(
        Array.isArray(staffData)
          ? staffData
          : staffData?.results || []
      );
    } catch (err) {
      console.error(err);

      setError(
        "Unable to load payslips. Please check your session and backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const totalBasicSalary = useMemo(
    () =>
      payslips.reduce(
        (total, item) =>
          total + numberValue(item.basic_salary),
        0
      ),
    [payslips]
  );

  const totalAllowances = useMemo(
    () =>
      payslips.reduce(
        (total, item) =>
          total + numberValue(item.allowances),
        0
      ),
    [payslips]
  );

  const totalDeductions = useMemo(
    () =>
      payslips.reduce(
        (total, item) =>
          total + numberValue(item.deductions),
        0
      ),
    [payslips]
  );

  const totalNetSalary = useMemo(
    () =>
      payslips.reduce(
        (total, item) =>
          total + numberValue(item.net_salary),
        0
      ),
    [payslips]
  );

  const paidPayslips = useMemo(
    () =>
      payslips.filter(
        (item) => item.status === "PAID"
      ).length,
    [payslips]
  );

  const draftPayslips = useMemo(
    () =>
      payslips.filter(
        (item) => item.status === "DRAFT"
      ).length,
    [payslips]
  );

  const filteredPayslips = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return payslips;
    }

    return payslips.filter((item) => {
      const member = staff.find(
        (staffMember) =>
          staffMember.id === item.staff
      );

      const staffId =
        member?.staff_id?.toLowerCase() || "";

      const role =
        member?.role?.toLowerCase() || "";

      const phone =
        member?.phone?.toLowerCase() || "";

      const staffName =
        item.staff_name?.toLowerCase() || "";

      const period =
        `${monthName(item.month)} ${item.year}`.toLowerCase();

      return (
        staffId.includes(query) ||
        role.includes(query) ||
        phone.includes(query) ||
        staffName.includes(query) ||
        period.includes(query) ||
        String(item.staff).includes(query)
      );
    });
  }, [payslips, staff, search]);

  function getStaffMember(staffId: number) {
    return staff.find(
      (item) => item.id === staffId
    );
  }

  function getStaffName(payslip: Payslip) {
    if (payslip.staff_name) {
      return payslip.staff_name;
    }

    const member = getStaffMember(payslip.staff);

    if (!member) {
      return `Staff #${payslip.staff}`;
    }

    return member.staff_id;
  }

  function getStaffRole(staffId: number) {
    return (
      getStaffMember(staffId)?.role ||
      "Staff"
    );
  }

  function openCreateModal() {
    setSelectedPayslip(null);

    setForm({
      ...EMPTY_FORM,
      year: String(
        CURRENT_DATE.getFullYear()
      ),
      month: String(
        CURRENT_DATE.getMonth() + 1
      ),
    });

    setFormError("");
    setModalMode("create");
  }

  function openEditModal(
    payslip: Payslip
  ) {
    setSelectedPayslip(payslip);

    setForm({
      staff: String(payslip.staff),
      month: String(payslip.month),
      year: String(payslip.year),
      basic_salary: String(
        payslip.basic_salary ?? ""
      ),
      allowances: String(
        payslip.allowances ?? 0
      ),
      deductions: String(
        payslip.deductions ?? 0
      ),
      status: payslip.status || "DRAFT",
    });

    setFormError("");
    setModalMode("edit");
  }

  function closeModal() {
    if (saving) return;

    setModalMode(null);
    setSelectedPayslip(null);
    setForm(EMPTY_FORM);
    setFormError("");
  }

  function updateForm(
    field: keyof PayslipForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function calculateNetSalary() {
    return (
      numberValue(form.basic_salary) +
      numberValue(form.allowances) -
      numberValue(form.deductions)
    );
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setFormError("");

    if (!form.staff) {
      setFormError(
        "Please select a staff member."
      );
      return;
    }

    const month = Number(form.month);
    const year = Number(form.year);

    if (
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12
    ) {
      setFormError(
        "Please select a valid month."
      );
      return;
    }

    if (
      !Number.isInteger(year) ||
      year < 2000 ||
      year > 2100
    ) {
      setFormError(
        "Please enter a valid year."
      );
      return;
    }

    if (
      !form.basic_salary ||
      numberValue(form.basic_salary) <= 0
    ) {
      setFormError(
        "Basic salary must be greater than zero."
      );
      return;
    }

    if (
      numberValue(form.allowances) < 0
    ) {
      setFormError(
        "Allowances cannot be negative."
      );
      return;
    }

    if (
      numberValue(form.deductions) < 0
    ) {
      setFormError(
        "Deductions cannot be negative."
      );
      return;
    }

    const netSalary = calculateNetSalary();

    if (netSalary < 0) {
      setFormError(
        "Deductions cannot be greater than the combined basic salary and allowances."
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        staff: Number(form.staff),
        month,
        year,
        basic_salary: Number(
          form.basic_salary
        ),
        allowances: Number(
          form.allowances || 0
        ),
        deductions: Number(
          form.deductions || 0
        ),
        status: form.status,
      };

      if (modalMode === "create") {
        await createPayslip(payload);
      } else if (
        modalMode === "edit" &&
        selectedPayslip
      ) {
        await updatePayslip(
          selectedPayslip.id,
          payload
        );
      }

      closeModal();

      await loadData();
    } catch (err) {
      console.error(err);

      setFormError(
        "Unable to save payslip. Please verify the staff member, payroll period and salary details."
      );
    } finally {
      setSaving(false);
    }
  }

  function printPayslip(payslip: Payslip) {
    const staffMember = getStaffMember(payslip.staff);

    const staffName = getStaffName(payslip);
    const staffRole = getStaffRole(payslip.staff);

    const basicSalary = numberValue(payslip.basic_salary);
    const allowances = numberValue(payslip.allowances);
    const deductions = numberValue(payslip.deductions);
    const netSalary = numberValue(payslip.net_salary);

    const printWindow = window.open(
        "",
        "_blank",
        "width=900,height=900"
    );

    if (!printWindow) {
        setError(
        "Unable to open the print window. Please allow pop-ups for this site."
        );
        return;
    }

    const generatedDate = payslip.generated_at
        ? new Date(payslip.generated_at).toLocaleString("en-KE")
        : new Date().toLocaleString("en-KE");

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>
            Payslip - ${staffName} - ${monthName(payslip.month)} ${payslip.year}
            </title>

            <style>
            * {
                box-sizing: border-box;
            }

            body {
                margin: 0;
                padding: 40px;
                font-family: Arial, Helvetica, sans-serif;
                color: #0f172a;
                background: white;
            }

            .payslip {
                max-width: 800px;
                margin: 0 auto;
                border: 1px solid #cbd5e1;
                padding: 36px;
            }

            .header {
                text-align: center;
                border-bottom: 2px solid #0f172a;
                padding-bottom: 20px;
                margin-bottom: 24px;
            }

            .facility-name {
                font-size: 24px;
                font-weight: 800;
                margin-bottom: 6px;
            }

            .title {
                font-size: 20px;
                font-weight: 700;
                margin-top: 12px;
            }

            .period {
                margin-top: 6px;
                color: #475569;
                font-size: 14px;
            }

            .section {
                margin-top: 24px;
            }

            .section-title {
                font-size: 14px;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 0.06em;
                color: #475569;
                border-bottom: 1px solid #e2e8f0;
                padding-bottom: 8px;
                margin-bottom: 12px;
            }

            .employee-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px 30px;
            }

            .label {
                font-size: 11px;
                color: #64748b;
                text-transform: uppercase;
            }

            .value {
                font-size: 14px;
                font-weight: 600;
                margin-top: 3px;
            }

            table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 12px;
            }

            th,
            td {
                padding: 12px;
                border-bottom: 1px solid #e2e8f0;
                text-align: left;
                font-size: 14px;
            }

            th:last-child,
            td:last-child {
                text-align: right;
            }

            .net-row {
                background: #f0fdf4;
            }

            .net-row td {
                font-size: 16px;
                font-weight: 800;
                border-bottom: none;
            }

            .status {
                display: inline-block;
                margin-top: 16px;
                padding: 6px 12px;
                border-radius: 999px;
                font-size: 12px;
                font-weight: 700;
            }

            .paid {
                background: #dcfce7;
                color: #166534;
            }

            .draft {
                background: #fef3c7;
                color: #92400e;
            }

            .footer {
                margin-top: 36px;
                padding-top: 16px;
                border-top: 1px solid #e2e8f0;
                font-size: 11px;
                color: #64748b;
                text-align: center;
            }

            @media print {
                body {
                padding: 0;
                }

                .payslip {
                border: none;
                max-width: none;
                }
            }
            </style>
        </head>

        <body>
            <div class="payslip">

            <div class="header">
                <div class="facility-name">
                HMIS
                </div>

                <div class="title">
                STAFF PAYSLIP
                </div>

                <div class="period">
                ${monthName(payslip.month)} ${payslip.year}
                </div>
            </div>

            <div class="section">
                <div class="section-title">
                Employee Information
                </div>

                <div class="employee-grid">

                <div>
                    <div class="label">
                    Employee Name
                    </div>

                    <div class="value">
                    ${staffName}
                    </div>
                </div>

                <div>
                    <div class="label">
                    Staff ID
                    </div>

                    <div class="value">
                    ${staffMember?.staff_id || `Staff #${payslip.staff}`}
                    </div>
                </div>

                <div>
                    <div class="label">
                    Role
                    </div>

                    <div class="value">
                    ${staffRole}
                    </div>
                </div>

                <div>
                    <div class="label">
                    Payroll Period
                    </div>

                    <div class="value">
                    ${monthName(payslip.month)} ${payslip.year}
                    </div>
                </div>

                </div>
            </div>

            <div class="section">
                <div class="section-title">
                Salary Details
                </div>

                <table>
                <thead>
                    <tr>
                    <th>Description</th>
                    <th>Amount</th>
                    </tr>
                </thead>

                <tbody>
                    <tr>
                    <td>Basic Salary</td>
                    <td>${money(basicSalary)}</td>
                    </tr>

                    <tr>
                    <td>Allowances</td>
                    <td>${money(allowances)}</td>
                    </tr>

                    <tr>
                    <td>Deductions</td>
                    <td>${money(deductions)}</td>
                    </tr>

                    <tr class="net-row">
                    <td>NET SALARY</td>
                    <td>${money(netSalary)}</td>
                    </tr>
                </tbody>
                </table>

                <div class="status ${
                payslip.status === "PAID"
                    ? "paid"
                    : "draft"
                }">
                ${
                    payslip.status === "PAID"
                    ? "PAID"
                    : "DRAFT"
                }
                </div>
            </div>

            <div class="footer">
                Generated: ${generatedDate}
                <br />
                HMIS Payroll System
            </div>

            </div>

            <script>
            window.onload = function () {
                window.print();

                window.onafterprint = function () {
                window.close();
                };
            };
            </script>
        </body>
        </html>
    `);

    printWindow.document.close();
    }

  async function handleDelete() {
    if (!deleteTarget) return;

    const targetId = deleteTarget.id;

    try {
        setSaving(true);
        setError("");

        await deletePayslip(targetId);

        /*
        * Remove it immediately from the UI.
        * This prevents the deleted/stale row from remaining visible.
        */
        setPayslips((current) =>
        current.filter(
            (item) => item.id !== targetId
        )
        );

        setDeleteTarget(null);

        /*
        * Refresh from backend to make sure the UI
        * matches the database.
        */
        await loadData();

    } catch (err) {
        console.error(err);

        const message =
        err instanceof Error
            ? err.message
            : String(err);

        /*
        * If the backend says the record no longer exists,
        * treat it as already deleted rather than showing
        * a confusing failure.
        */
        if (
        message.includes(
            "No Payslip matches the given query"
        ) ||
        message.includes(
            "No payslip matches the given query"
        )
        ) {
        setPayslips((current) =>
            current.filter(
            (item) => item.id !== targetId
            )
        );

        setDeleteTarget(null);

        setError(
            "This payslip had already been removed. The register has been refreshed."
        );

        await loadData();

        return;
        }

        setError(
        "Unable to delete this payslip. Please refresh the page and try again."
        );
    } finally {
        setSaving(false);
    }
    }

  return (
    <DashboardLayout>
      <div className="space-y-7">

        {/* HEADER */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <span>Human Resources</span>
              <span>/</span>

              <span className="text-blue-600">
                Payslips
              </span>
            </div>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Payslips
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Generate and manage staff payslips,
              payroll periods, allowances,
              deductions and net salaries from one
              centralized payroll workspace.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={
                  loading
                    ? "animate-spin"
                    : ""
                }
              />

              Refresh
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus size={18} />

              Add Payslip
            </button>

          </div>
        </div>

        {/* ERROR */}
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

        {/* STATISTICS */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Payslips"
            value={String(
              payslips.length
            )}
            subtitle="Configured payroll records"
            icon={FileText}
            iconClass="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Basic Salaries"
            value={money(
              totalBasicSalary
            )}
            subtitle="Combined basic salaries"
            icon={Banknote}
            iconClass="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Deductions"
            value={money(
              totalDeductions
            )}
            subtitle="Combined payroll deductions"
            icon={TrendingDown}
            iconClass="bg-red-50 text-red-600"
          />

          <StatCard
            title="Net Payroll"
            value={money(
              totalNetSalary
            )}
            subtitle="Combined net salaries"
            icon={Calculator}
            iconClass="bg-purple-50 text-purple-600"
          />

        </div>

        {/* PAYROLL STATUS SUMMARY */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={20} />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Paid Payslips
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {paidPayslips}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Clock3 size={20} />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Draft Payslips
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {draftPayslips}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <TrendingDown size={20} />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Allowances
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {money(
                    totalAllowances
                  )}
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* SEARCH */}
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
              placeholder="Search staff, role, phone or payroll period..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {search && (
            <div className="mt-3 border-t border-slate-100 pt-3">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredPayslips.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {payslips.length}
                </span>{" "}
                payslips
              </p>
            </div>
          )}
        </div>

        {/* TABLE */}
        {loading ? (
          <LoadingTable />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* TABLE HEADER */}
            <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-slate-800">
                  Payslip Register
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {filteredPayslips.length} payslip
                  {filteredPayslips.length === 1
                    ? ""
                    : "s"} displayed
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Wallet
                  size={15}
                  className="text-blue-500"
                />

                Staff payroll records
              </div>
            </div>

            {filteredPayslips.length === 0 ? (
              <div className="px-6 py-16 text-center">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <FileText size={26} />
                </div>

                <h3 className="mt-4 font-semibold text-slate-800">
                  No payslips found
                </h3>

                <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                  {search
                    ? "No payslips match your search."
                    : "No payslips have been generated yet."}
                </p>

                {search ? (
                  <button
                    type="button"
                    onClick={() =>
                      setSearch("")
                    }
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Clear search
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={
                      openCreateModal
                    }
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Add payslip
                  </button>
                )}

              </div>
            ) : (
              <div className="overflow-x-auto">

                <table className="min-w-[1300px] w-full text-left text-sm">

                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>

                      <th className="px-6 py-4 font-semibold">
                        Staff
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Period
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Basic Salary
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Allowances
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Deductions
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Net Salary
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Status
                      </th>

                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>

                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {filteredPayslips.map(
                      (item) => (
                        <tr
                          key={item.id}
                          className="transition hover:bg-slate-50"
                        >

                          {/* STAFF */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">

                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                                {getStaffName(item)
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </div>

                              <div>
                                <p className="font-semibold text-slate-800">
                                  {getStaffName(
                                    item
                                  )}
                                </p>

                                <p className="mt-0.5 text-xs text-slate-500">
                                  {getStaffRole(
                                    item.staff
                                  )}
                                </p>
                              </div>

                            </div>
                          </td>

                          {/* PERIOD */}
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-semibold text-slate-700">
                                {monthName(
                                  item.month
                                )}
                              </p>

                              <p className="mt-0.5 text-xs text-slate-500">
                                {item.year}
                              </p>
                            </div>
                          </td>

                          {/* BASIC */}
                          <td className="px-6 py-4 font-semibold text-slate-700">
                            {money(
                              item.basic_salary
                            )}
                          </td>

                          {/* ALLOWANCES */}
                          <td className="px-6 py-4 text-emerald-600">
                            {money(
                              item.allowances
                            )}
                          </td>

                          {/* DEDUCTIONS */}
                          <td className="px-6 py-4 text-red-600">
                            {money(
                              item.deductions
                            )}
                          </td>

                          {/* NET */}
                          <td className="px-6 py-4">
                            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                              {money(
                                item.net_salary
                              )}
                            </span>
                          </td>

                          {/* STATUS */}
                          <td className="px-6 py-4">

                            {item.status ===
                            "PAID" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                                <CheckCircle2
                                  size={13}
                                />

                                Paid
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-200">
                                <Clock3
                                  size={13}
                                />

                                Draft
                              </span>
                            )}

                          </td>

                          {/* ACTIONS */}
                            <td className="px-6 py-4">
                            <div className="flex justify-end gap-2">

                                {/* PRINT */}
                                <button
                                type="button"
                                onClick={() => printPayslip(item)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600"
                                title="Print payslip"
                                >
                                <Printer size={16} />
                                </button>

                                {/* EDIT */}
                                <button
                                type="button"
                                onClick={() => openEditModal(item)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                                title="Edit payslip"
                                >
                                <Pencil size={16} />
                                </button>

                                {/* DELETE */}
                                <button
                                type="button"
                                onClick={() => setDeleteTarget(item)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                title="Delete payslip"
                                >
                                <Trash2 size={16} />
                                </button>

                            </div>
                            </td>

                        </tr>
                      )
                    )}

                  </tbody>
                </table>

              </div>
            )}

          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {modalMode === "create"
                    ? "Add Payslip"
                    : "Edit Payslip"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {modalMode === "create"
                    ? "Create a payroll record for a staff member."
                    : "Update the selected payslip."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
              >
                <X size={19} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="space-y-6 px-6 py-6">

                {/* FORM ERROR */}
                {formError && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">

                    <AlertCircle
                      size={17}
                      className="mt-0.5 shrink-0"
                    />

                    <span>{formError}</span>

                  </div>
                )}

                {/* STAFF + PERIOD */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

                  {/* STAFF */}
                  <div className="md:col-span-1">

                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Staff Member
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <select
                        value={form.staff}
                        onChange={(event) =>
                          updateForm(
                            "staff",
                            event.target.value
                          )
                        }
                        disabled={
                          saving ||
                          modalMode ===
                            "edit"
                        }
                        className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500"
                      >

                        <option value="">
                          Select staff member
                        </option>

                        {staff
                          .filter(
                            (member) =>
                              member.is_active ||
                              String(
                                member.id
                              ) ===
                                form.staff
                          )
                          .map(
                            (member) => (
                              <option
                                key={
                                  member.id
                                }
                                value={
                                  member.id
                                }
                              >
                                {member.staff_id}{" "}
                                —{" "}
                                {
                                  member.role
                                }
                              </option>
                            )
                          )}

                      </select>

                      <ChevronDown
                        size={16}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                    </div>

                    {modalMode ===
                      "edit" && (
                      <p className="mt-1.5 text-xs text-slate-500">
                        Staff assignment cannot
                        be changed when editing
                        a payslip.
                      </p>
                    )}

                  </div>

                  {/* MONTH */}
                  <div>

                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Month
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <select
                        value={form.month}
                        onChange={(event) =>
                          updateForm(
                            "month",
                            event.target.value
                          )
                        }
                        disabled={saving}
                        className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                      >

                        {MONTHS.map(
                          (month) => (
                            <option
                              key={
                                month.value
                              }
                              value={
                                month.value
                              }
                            >
                              {month.label}
                            </option>
                          )
                        )}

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
                      Year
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
                        updateForm(
                          "year",
                          event.target.value
                        )
                      }
                      disabled={saving}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    />

                  </div>

                </div>

                {/* SALARY */}
                <div>

                  <div className="mb-3">
                    <h3 className="text-sm font-bold text-slate-800">
                      Payroll Components
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Enter the amounts used to calculate
                      the employee's net salary.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                    {/* BASIC */}
                    <div>

                      <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                        Basic Salary
                        <span className="ml-1 text-red-500">
                          *
                        </span>
                      </label>

                      <div className="relative">

                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                          KES
                        </span>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={
                            form.basic_salary
                          }
                          onChange={(event) =>
                            updateForm(
                              "basic_salary",
                              event.target.value
                            )
                          }
                          disabled={saving}
                          placeholder="0.00"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-12 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                        />

                      </div>

                    </div>

                    {/* ALLOWANCES */}
                    <div>

                      <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                        Allowances
                      </label>

                      <div className="relative">

                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                          KES
                        </span>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={
                            form.allowances
                          }
                          onChange={(event) =>
                            updateForm(
                              "allowances",
                              event.target.value
                            )
                          }
                          disabled={saving}
                          placeholder="0.00"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-12 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                        />

                      </div>

                    </div>

                    {/* DEDUCTIONS */}
                    <div>

                      <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                        Deductions
                      </label>

                      <div className="relative">

                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                          KES
                        </span>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={
                            form.deductions
                          }
                          onChange={(event) =>
                            updateForm(
                              "deductions",
                              event.target.value
                            )
                          }
                          disabled={saving}
                          placeholder="0.00"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-12 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                        />

                      </div>

                    </div>

                  </div>

                </div>

                {/* NET SALARY PREVIEW */}
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4">

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div>

                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                        Net Salary Preview
                      </p>

                      <p className="mt-1 text-xs text-emerald-600">
                        Basic salary + allowances − deductions.
                        Django recalculates the final value
                        when the payslip is saved.
                      </p>

                    </div>

                    <p className="text-2xl font-bold text-emerald-700">
                      {money(
                        calculateNetSalary()
                      )}
                    </p>

                  </div>

                </div>

                {/* STATUS */}
                <div>

                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Status
                  </label>

                  <div className="relative max-w-xs">

                    <select
                      value={form.status}
                      onChange={(event) =>
                        updateForm(
                          "status",
                          event.target.value
                        )
                      }
                      disabled={saving}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    >

                      <option value="DRAFT">
                        Draft
                      </option>

                      <option value="PAID">
                        Paid
                      </option>

                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                  </div>

                </div>

              </div>

              {/* FOOTER */}
              <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">

                <button
                  type="button"
                  onClick={closeModal}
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

                  {saving && (
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {modalMode === "create"
                    ? "Create Payslip"
                    : "Save Changes"}

                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={21} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Delete Payslip?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">

              You are about to delete the payslip
              for{" "}

              <span className="font-semibold text-slate-700">
                {getStaffName(
                  deleteTarget
                )}
              </span>{" "}

              for{" "}

              <span className="font-semibold text-slate-700">
                {monthName(
                  deleteTarget.month
                )}{" "}
                {deleteTarget.year}
              </span>
              .

            </p>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-700">

              This action cannot be undone. The
              payslip and its payroll record will be
              permanently removed.

            </div>

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={() =>
                  setDeleteTarget(null)
                }
                disabled={saving}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {saving && (
                  <RefreshCw
                    size={16}
                    className="animate-spin"
                  />
                )}

                Delete Payslip

              </button>

            </div>

          </div>

        </div>
      )}

    </DashboardLayout>
  );
}