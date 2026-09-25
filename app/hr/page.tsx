"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Building2,
  Clock3,
  CalendarDays,
  WalletCards,
  Receipt,
  FileText,
  UserCheck,
  UserX,
  TrendingUp,
  RefreshCw,
  ArrowRight,
} from "lucide-react";

import DashboardLayout from "@/app/components/layout/DashboardLayout";

import {
  getStaff,
  getDepartments,
  getAttendance,
  getLeaves,
  getSalaryStructures,
  getDeductions,
  getPayslips,
} from "@/app/lib/api";

interface StaffMember {
  id: number;
  staff_id: string;
  role: string;
  phone?: string;
  is_active: boolean;
  user: number;
  department?: number | null;
}

interface Department {
  id: number;
  name: string;
  description?: string;
}

interface AttendanceRecord {
  id: number;
  staff: number;
  date: string;
  status: string;
  check_in?: string | null;
  check_out?: string | null;
}

interface LeaveRecord {
  id: number;
  staff: number;
  leave_type: string;
  reason?: string;
  start_date: string;
  end_date: string;
  status: string;
}

interface SalaryStructure {
  id: number;
  staff: number;
  basic_salary: string;
  house_allowance: string;
  medical_allowance: string;
  transport_allowance: string;
  total_earnings: number;
}

interface Deduction {
  id: number;
  staff: number;
  deduction_type: string;
  amount: string;
  description?: string;
  is_active: boolean;
}

interface Payslip {
  id: number;
  staff: number;
  staff_name?: string;
  month: number;
  year: number;
  basic_salary: string;
  allowances: string;
  deductions: string;
  net_salary: string;
  status: string;
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ElementType;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-800">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {subtitle}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href?: string;
}) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <div>
        <h2 className="text-lg font-bold text-slate-800">
          {title}
        </h2>

        <p className="text-sm text-slate-500">
          {description}
        </p>
      </div>

      {href && (
        <a
          href={href}
          className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          View all
          <ArrowRight size={15} />
        </a>
      )}
    </div>
  );
}

export default function HRPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [salaryStructures, setSalaryStructures] = useState<
    SalaryStructure[]
  >([]);
  const [deductions, setDeductions] = useState<Deduction[]>([]);
  const [payslips, setPayslips] = useState<Payslip[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadHRData() {
    try {
      setLoading(true);
      setError("");

      const [
        staffData,
        departmentData,
        attendanceData,
        leaveData,
        salaryData,
        deductionData,
        payslipData,
      ] = await Promise.all([
        getStaff(),
        getDepartments(),
        getAttendance(),
        getLeaves(),
        getSalaryStructures(),
        getDeductions(),
        getPayslips(),
      ]);

      setStaff(staffData);
      setDepartments(departmentData);
      setAttendance(attendanceData);
      setLeaves(leaveData);
      setSalaryStructures(salaryData);
      setDeductions(deductionData);
      setPayslips(payslipData);
    } catch (err) {
      console.error(err);
      setError(
        "Unable to load HR data. Please check your session and backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHRData();
  }, []);

  const activeStaff = useMemo(
    () => staff.filter((item) => item.is_active),
    [staff]
  );

  const today = new Date().toISOString().split("T")[0];

  const todayAttendance = useMemo(
    () =>
      attendance.filter(
        (item) => item.date === today
      ),
    [attendance, today]
  );

  const presentToday = todayAttendance.filter(
    (item) => item.status === "PRESENT"
  ).length;

  const absentToday = todayAttendance.filter(
    (item) => item.status === "ABSENT"
  ).length;

  const pendingLeaves = leaves.filter(
    (item) => item.status === "PENDING"
  ).length;

  const activeDeductions = deductions.filter(
    (item) => item.is_active
  );

  const totalPayroll = salaryStructures.reduce(
    (sum, item) =>
      sum + Number(item.total_earnings || 0),
    0
  );

  const totalDeductions = activeDeductions.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const totalNetPayroll =
    totalPayroll - totalDeductions;

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* HEADER */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              Administration
            </p>

            <h1 className="mt-1 text-3xl font-bold text-slate-900">
              Human Resources
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-slate-500">
              Manage staff, departments, attendance, leave,
              salary structures, deductions and payslips
              from one centralized HR workspace.
            </p>
          </div>

          <button
            onClick={loadHRData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                loading ? "animate-spin" : ""
              }
            />
            Refresh HR data
          </button>
        </div>

        {/* ERROR */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-32 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        ) : (
          <>
            {/* STAT CARDS */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">

              <StatCard
                title="Total Staff"
                value={staff.length}
                subtitle={`${activeStaff.length} active employees`}
                icon={Users}
                iconClass="bg-blue-50 text-blue-600"
              />

              <StatCard
                title="Departments"
                value={departments.length}
                subtitle="Active facility departments"
                icon={Building2}
                iconClass="bg-cyan-50 text-cyan-600"
              />

              <StatCard
                title="Present Today"
                value={presentToday}
                subtitle={`${absentToday} absent today`}
                icon={UserCheck}
                iconClass="bg-emerald-50 text-emerald-600"
              />

              <StatCard
                title="Pending Leave"
                value={pendingLeaves}
                subtitle="Requests awaiting approval"
                icon={CalendarDays}
                iconClass="bg-amber-50 text-amber-600"
              />
            </div>

            {/* PAYROLL SUMMARY */}
            <div>
              <SectionHeader
                title="Payroll Overview"
                description="Current salary, deductions and estimated net payroll."
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

                <StatCard
                  title="Gross Payroll"
                  value={`KES ${totalPayroll.toLocaleString()}`}
                  subtitle="Configured salary earnings"
                  icon={WalletCards}
                  iconClass="bg-indigo-50 text-indigo-600"
                />

                <StatCard
                  title="Active Deductions"
                  value={`KES ${totalDeductions.toLocaleString()}`}
                  subtitle={`${activeDeductions.length} active deductions`}
                  icon={Receipt}
                  iconClass="bg-red-50 text-red-600"
                />

                <StatCard
                  title="Estimated Net Payroll"
                  value={`KES ${totalNetPayroll.toLocaleString()}`}
                  subtitle="Gross earnings less deductions"
                  icon={TrendingUp}
                  iconClass="bg-emerald-50 text-emerald-600"
                />
              </div>
            </div>

            {/* QUICK ACCESS */}
            <div>
              <SectionHeader
                title="HR Management"
                description="Open a module to manage its records."
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">

                <a
                  href="/hr/staff"
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                >
                  <Users className="text-blue-600" />

                  <h3 className="mt-4 font-bold text-slate-800">
                    Staff Management
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Manage employees and staff records.
                  </p>
                </a>

                <a
                  href="/hr/departments"
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-cyan-200 hover:shadow-lg"
                >
                  <Building2 className="text-cyan-600" />

                  <h3 className="mt-4 font-bold text-slate-800">
                    Departments
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Manage facility departments.
                  </p>
                </a>

                <a
                  href="/hr/attendance"
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
                >
                  <Clock3 className="text-emerald-600" />

                  <h3 className="mt-4 font-bold text-slate-800">
                    Attendance
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Track staff attendance and working hours.
                  </p>
                </a>

                <a
                  href="/hr/leaves"
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-amber-200 hover:shadow-lg"
                >
                  <CalendarDays className="text-amber-600" />

                  <h3 className="mt-4 font-bold text-slate-800">
                    Leave Management
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Review and manage leave applications.
                  </p>
                </a>

                <a
                  href="/hr/salary-structures"
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
                >
                  <WalletCards className="text-indigo-600" />

                  <h3 className="mt-4 font-bold text-slate-800">
                    Salary Structures
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Configure staff earnings and allowances.
                  </p>
                </a>

                <a
                  href="/hr/deductions"
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-red-200 hover:shadow-lg"
                >
                  <Receipt className="text-red-600" />

                  <h3 className="mt-4 font-bold text-slate-800">
                    Deductions
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Manage taxes, loans and deductions.
                  </p>
                </a>

                <a
                  href="/hr/payslips"
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-purple-200 hover:shadow-lg"
                >
                  <FileText className="text-purple-600" />

                  <h3 className="mt-4 font-bold text-slate-800">
                    Payslips
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Generate and manage employee payslips.
                  </p>
                </a>

                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5">
                  <UserX className="text-slate-400" />

                  <h3 className="mt-4 font-bold text-slate-700">
                    HR Reports
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    HR analytics and reports will be connected next.
                  </p>
                </div>
              </div>
            </div>

            {/* RECENT PAYSLIPS */}
            <div>
              <SectionHeader
                title="Recent Payslips"
                description="Latest payroll records."
                href="/hr/payslips"
              />

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                {payslips.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    No payslips have been generated yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-5 py-4">
                            Staff
                          </th>
                          <th className="px-5 py-4">
                            Period
                          </th>
                          <th className="px-5 py-4">
                            Basic
                          </th>
                          <th className="px-5 py-4">
                            Allowances
                          </th>
                          <th className="px-5 py-4">
                            Deductions
                          </th>
                          <th className="px-5 py-4">
                            Net Salary
                          </th>
                          <th className="px-5 py-4">
                            Status
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {payslips
                          .slice(0, 5)
                          .map((payslip) => (
                            <tr
                              key={payslip.id}
                              className="hover:bg-slate-50"
                            >
                              <td className="px-5 py-4 font-medium text-slate-800">
                                {payslip.staff_name ||
                                  `Staff #${payslip.staff}`}
                              </td>

                              <td className="px-5 py-4 text-slate-600">
                                {payslip.month}/
                                {payslip.year}
                              </td>

                              <td className="px-5 py-4">
                                KES{" "}
                                {Number(
                                  payslip.basic_salary
                                ).toLocaleString()}
                              </td>

                              <td className="px-5 py-4">
                                KES{" "}
                                {Number(
                                  payslip.allowances
                                ).toLocaleString()}
                              </td>

                              <td className="px-5 py-4 text-red-600">
                                KES{" "}
                                {Number(
                                  payslip.deductions
                                ).toLocaleString()}
                              </td>

                              <td className="px-5 py-4 font-semibold text-emerald-600">
                                KES{" "}
                                {Number(
                                  payslip.net_salary
                                ).toLocaleString()}
                              </td>

                              <td className="px-5 py-4">
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    payslip.status ===
                                    "PAID"
                                      ? "bg-emerald-100 text-emerald-700"
                                      : "bg-amber-100 text-amber-700"
                                  }`}
                                >
                                  {payslip.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* DEPARTMENT SUMMARY */}
            <div>
              <SectionHeader
                title="Departments"
                description="Departments configured for this facility."
                href="/hr/departments"
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                {departments.slice(0, 8).map((department) => {
                  const departmentStaff =
                    staff.filter(
                      (item) =>
                        item.department ===
                        department.id
                    ).length;

                  return (
                    <div
                      key={department.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Building2 size={19} />
                        </div>

                        <span className="text-xs font-semibold text-slate-400">
                          #{department.id}
                        </span>
                      </div>

                      <h3 className="mt-4 font-bold text-slate-800">
                        {department.name}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {department.description ||
                          "No description"}
                      </p>

                      <div className="mt-4 border-t border-slate-100 pt-3">
                        <span className="text-sm font-semibold text-blue-600">
                          {departmentStaff} staff
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}