"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  CheckCircle2,
  Clock3,
  Printer,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { getPayslips, getStaff } from "@/app/lib/api";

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

function monthName(month: number) {
  return (
    MONTHS.find((item) => item.value === month)?.label ||
    `Month ${month}`
  );
}

export default function PrintPayslipPage() {
  const params = useParams();

  const payslipId = Number(params?.id);

  const [payslip, setPayslip] = useState<Payslip | null>(null);
  const [staffMember, setStaffMember] = useState<StaffMember | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPayslip() {
    try {
      setLoading(true);
      setError("");

      const [payslipData, staffData] = await Promise.all([
        getPayslips(),
        getStaff(),
      ]);

      const payslipList = Array.isArray(payslipData)
        ? payslipData
        : payslipData?.results || [];

      const staffList = Array.isArray(staffData)
        ? staffData
        : staffData?.results || [];

      const foundPayslip = payslipList.find(
        (item: Payslip) => Number(item.id) === payslipId
      );

      if (!foundPayslip) {
        setError("The requested payslip could not be found.");
        return;
      }

      setPayslip(foundPayslip);

      const foundStaff =
        staffList.find(
          (item: StaffMember) =>
            Number(item.id) === Number(foundPayslip.staff)
        ) || null;

      setStaffMember(foundStaff);
    } catch (err) {
      console.error(err);

      setError(
        "Unable to load the payslip. Please check your session and backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (Number.isFinite(payslipId) && payslipId > 0) {
      loadPayslip();
    } else {
      setError("Invalid payslip ID.");
      setLoading(false);
    }
  }, [payslipId]);

  function printDocument() {
    window.print();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-5 shadow-sm">
          <RefreshCw
            size={20}
            className="animate-spin text-blue-600"
          />

          <span className="text-sm font-medium text-slate-600">
            Loading payslip...
          </span>
        </div>
      </div>
    );
  }

  if (error || !payslip) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-7 shadow-lg">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertCircle size={23} />
          </div>

          <h1 className="mt-4 text-lg font-bold text-slate-900">
            Unable to display payslip
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error || "The payslip could not be found."}
          </p>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={16} />
              Back
            </button>

            <button
              type="button"
              onClick={loadPayslip}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const staffName =
    payslip.staff_name ||
    staffMember?.staff_id ||
    `Staff #${payslip.staff}`;

  const basicSalary = Number(payslip.basic_salary || 0);
  const allowances = Number(payslip.allowances || 0);
  const deductions = Number(payslip.deductions || 0);
  const netSalary = Number(payslip.net_salary || 0);

  const generatedDate = payslip.generated_at
    ? new Date(payslip.generated_at).toLocaleString("en-KE")
    : new Date().toLocaleString("en-KE");

  return (
    <>
      {/* =====================================================
          PRINT CONTROLS
      ====================================================== */}

      <div className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm print:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <button
            type="button"
            onClick={printDocument}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Printer size={17} />
            Print Payslip
          </button>
        </div>
      </div>

      {/* =====================================================
          PAGE
      ====================================================== */}

      <main className="min-h-screen bg-slate-100 px-4 py-8 print:min-h-0 print:bg-white print:p-0">
        <div className="mx-auto max-w-[210mm] bg-white shadow-xl print:max-w-none print:shadow-none">
          {/* =================================================
              A4 PAYSLIP
          ================================================== */}

          <section className="p-[18mm] print:p-[15mm]">
            {/* HEADER */}

            <header className="border-b-2 border-slate-900 pb-6">
              <div className="flex items-start justify-between gap-8">
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-slate-900">
                    HMIS
                  </h1>

                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Health Management Information System
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xl font-bold uppercase tracking-wide text-slate-900">
                    Staff Payslip
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-500">
                    {monthName(payslip.month)} {payslip.year}
                  </p>
                </div>
              </div>
            </header>

            {/* EMPLOYEE INFORMATION */}

            <section className="mt-7">
              <h2 className="border-b border-slate-200 pb-2 text-xs font-bold uppercase tracking-widest text-slate-500">
                Employee Information
              </h2>

              <div className="mt-4 grid grid-cols-2 gap-x-12 gap-y-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Employee Name
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {staffName}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Staff ID
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {staffMember?.staff_id || `Staff #${payslip.staff}`}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Role
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {staffMember?.role || "Staff"}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Payroll Period
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {monthName(payslip.month)} {payslip.year}
                  </p>
                </div>
              </div>
            </section>

            {/* SALARY DETAILS */}

            <section className="mt-8">
              <h2 className="border-b border-slate-200 pb-2 text-xs font-bold uppercase tracking-widest text-slate-500">
                Salary Details
              </h2>

              <table className="mt-4 w-full border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-300">
                    <th className="py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      Description
                    </th>

                    <th className="py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                      Amount
                    </th>
                  </tr>
                </thead>

                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="py-4 text-sm font-medium text-slate-700">
                      Basic Salary
                    </td>

                    <td className="py-4 text-right text-sm font-semibold text-slate-900">
                      {money(basicSalary)}
                    </td>
                  </tr>

                  <tr className="border-b border-slate-200">
                    <td className="py-4 text-sm font-medium text-slate-700">
                      Allowances
                    </td>

                    <td className="py-4 text-right text-sm font-semibold text-emerald-700">
                      {money(allowances)}
                    </td>
                  </tr>

                  <tr className="border-b border-slate-200">
                    <td className="py-4 text-sm font-medium text-slate-700">
                      Deductions
                    </td>

                    <td className="py-4 text-right text-sm font-semibold text-red-700">
                      ({money(deductions)})
                    </td>
                  </tr>

                  <tr className="bg-slate-50">
                    <td className="px-4 py-5 text-base font-black uppercase text-slate-900">
                      Net Salary
                    </td>

                    <td className="px-4 py-5 text-right text-xl font-black text-emerald-700">
                      {money(netSalary)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* STATUS */}

            <section className="mt-7 flex items-center justify-between border-y border-slate-200 py-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Payment Status
                </p>

                <div className="mt-2">
                  {payslip.status === "PAID" ? (
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 print:border print:border-emerald-300">
                      <CheckCircle2 size={14} />
                      PAID
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 print:border print:border-amber-300">
                      <Clock3 size={14} />
                      DRAFT
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Generated
                </p>

                <p className="mt-1 text-xs font-medium text-slate-600">
                  {generatedDate}
                </p>
              </div>
            </section>

            {/* SIGNATURES */}

            <section className="mt-12 grid grid-cols-2 gap-16">
              <div>
                <div className="border-b border-slate-500" />

                <p className="mt-2 text-xs font-semibold text-slate-600">
                  Employee Signature
                </p>
              </div>

              <div>
                <div className="border-b border-slate-500" />

                <p className="mt-2 text-xs font-semibold text-slate-600">
                  Authorized Signature
                </p>
              </div>
            </section>

            {/* FOOTER */}

            <footer className="mt-12 border-t border-slate-200 pt-5 text-center">
              <p className="text-[10px] leading-5 text-slate-400">
                This payslip was generated electronically by the HMIS Payroll
                System.
              </p>

              <p className="text-[10px] text-slate-400">
                Please retain this document for your personal payroll records.
              </p>
            </footer>
          </section>
        </div>
      </main>

      {/* =====================================================
          PRINT CSS
      ====================================================== */}

      <style jsx global>{`
        @page {
          size: A4;
          margin: 0;
        }

        @media print {
          html,
          body {
            width: 210mm;
            min-height: 297mm;
            margin: 0;
            padding: 0;
            background: white !important;
          }

          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          * {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>
    </>
  );
}