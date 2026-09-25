"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronDown,
  FileText,
} from "lucide-react";

import DashboardLayout from "@/app/components/layout/DashboardLayout";

import {
  getLeaves,
  createLeave,
  updateLeave,
  deleteLeave,
  getStaff,
} from "@/app/lib/api";

interface LeaveRecord {
  id: number;
  staff: number;
  leave_type: "SICK" | "ANNUAL" | "EMERGENCY";
  reason: string;
  start_date: string;
  end_date: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  applied_at?: string | null;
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

interface LeaveForm {
  staff: string;
  leave_type: "SICK" | "ANNUAL" | "EMERGENCY";
  reason: string;
  start_date: string;
  end_date: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

const EMPTY_FORM: LeaveForm = {
  staff: "",
  leave_type: "ANNUAL",
  reason: "",
  start_date: "",
  end_date: "",
  status: "PENDING",
};

const LEAVE_TYPE_OPTIONS = [
  {
    value: "SICK",
    label: "Sick Leave",
  },
  {
    value: "ANNUAL",
    label: "Annual Leave",
  },
  {
    value: "EMERGENCY",
    label: "Emergency Leave",
  },
] as const;

const STATUS_OPTIONS = [
  {
    value: "PENDING",
    label: "Pending",
  },
  {
    value: "APPROVED",
    label: "Approved",
  },
  {
    value: "REJECTED",
    label: "Rejected",
  },
] as const;

function getLeaveTypeLabel(type: string) {
  return (
    LEAVE_TYPE_OPTIONS.find(
      (item) => item.value === type
    )?.label || type
  );
}

function getStatusLabel(status: string) {
  return (
    STATUS_OPTIONS.find(
      (item) => item.value === status
    )?.label || status
  );
}

function getStatusClasses(status: string) {
  switch (status) {
    case "APPROVED":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";

    case "PENDING":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";

    case "REJECTED":
      return "bg-red-50 text-red-700 ring-1 ring-red-200";

    default:
      return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
  }
}

function getStatusDot(status: string) {
  switch (status) {
    case "APPROVED":
      return "bg-emerald-500";

    case "PENDING":
      return "bg-amber-500";

    case "REJECTED":
      return "bg-red-500";

    default:
      return "bg-slate-400";
  }
}

function getLeaveTypeClasses(type: string) {
  switch (type) {
    case "SICK":
      return "bg-red-50 text-red-700 ring-1 ring-red-200";

    case "ANNUAL":
      return "bg-blue-50 text-blue-700 ring-1 ring-blue-200";

    case "EMERGENCY":
      return "bg-purple-50 text-purple-700 ring-1 ring-purple-200";

    default:
      return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
  }
}

function formatDate(date?: string | null) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date?: string | null) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleString("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function calculateDays(
  startDate: string,
  endDate: string
) {
  if (!startDate || !endDate) {
    return 0;
  }

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    return 0;
  }

  const difference =
    end.getTime() - start.getTime();

  if (difference < 0) {
    return 0;
  }

  return (
    Math.floor(
      difference / (1000 * 60 * 60 * 24)
    ) + 1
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
  value: number;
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

          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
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

export default function LeavePage() {
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [leaveTypeFilter, setLeaveTypeFilter] =
    useState("");
  const [staffFilter, setStaffFilter] = useState("");

  const [modalMode, setModalMode] =
    useState<ModalMode>(null);

  const [selectedLeave, setSelectedLeave] =
    useState<LeaveRecord | null>(null);

  const [form, setForm] =
    useState<LeaveForm>(EMPTY_FORM);

  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] =
    useState<LeaveRecord | null>(null);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [leaveData, staffData] =
        await Promise.all([
          getLeaves(),
          getStaff(),
        ]);

      setLeaves(
        Array.isArray(leaveData)
          ? leaveData
          : leaveData?.results || []
      );

      setStaff(
        Array.isArray(staffData)
          ? staffData
          : staffData?.results || []
      );
    } catch (err) {
      console.error(err);

      setError(
        "Unable to load leave records. Please check your session and backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const pendingCount = useMemo(
    () =>
      leaves.filter(
        (item) => item.status === "PENDING"
      ).length,
    [leaves]
  );

  const approvedCount = useMemo(
    () =>
      leaves.filter(
        (item) => item.status === "APPROVED"
      ).length,
    [leaves]
  );

  const rejectedCount = useMemo(
    () =>
      leaves.filter(
        (item) => item.status === "REJECTED"
      ).length,
    [leaves]
  );

  function getStaffMember(staffId: number) {
    return staff.find(
      (item) => item.id === staffId
    );
  }

  function getStaffName(staffId: number) {
    const member = getStaffMember(staffId);

    if (!member) {
      return `Staff #${staffId}`;
    }

    return member.staff_id;
  }

  function getStaffRole(staffId: number) {
    return (
      getStaffMember(staffId)?.role || "Staff"
    );
  }

  const filteredLeaves = useMemo(() => {
    const query = search.trim().toLowerCase();

    return leaves.filter((item) => {
      const member = getStaffMember(item.staff);

      const matchesSearch =
        !query ||
        getStaffName(item.staff)
          .toLowerCase()
          .includes(query) ||
        String(item.staff).includes(query) ||
        item.reason
          ?.toLowerCase()
          .includes(query) ||
        member?.phone
          ?.toLowerCase()
          .includes(query) ||
        member?.role
          ?.toLowerCase()
          .includes(query);

      const matchesStatus =
        !statusFilter ||
        item.status === statusFilter;

      const matchesLeaveType =
        !leaveTypeFilter ||
        item.leave_type === leaveTypeFilter;

      const matchesStaff =
        !staffFilter ||
        String(item.staff) === staffFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesLeaveType &&
        matchesStaff
      );
    });
  }, [
    leaves,
    staff,
    search,
    statusFilter,
    leaveTypeFilter,
    staffFilter,
  ]);

  function openCreateModal() {
    setSelectedLeave(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalMode("create");
  }

  function openEditModal(record: LeaveRecord) {
    setSelectedLeave(record);

    setForm({
      staff: String(record.staff),
      leave_type: record.leave_type,
      reason: record.reason || "",
      start_date: record.start_date,
      end_date: record.end_date,
      status: record.status,
    });

    setFormError("");
    setModalMode("edit");
  }

  function closeModal() {
    if (saving) return;

    setModalMode(null);
    setSelectedLeave(null);
    setForm(EMPTY_FORM);
    setFormError("");
  }

  function updateForm(
    field: keyof LeaveForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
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

    if (!form.leave_type) {
      setFormError(
        "Please select a leave type."
      );
      return;
    }

    if (!form.reason.trim()) {
      setFormError(
        "Please provide a reason for the leave request."
      );
      return;
    }

    if (!form.start_date) {
      setFormError(
        "Please select a start date."
      );
      return;
    }

    if (!form.end_date) {
      setFormError(
        "Please select an end date."
      );
      return;
    }

    if (
      new Date(form.end_date) <
      new Date(form.start_date)
    ) {
      setFormError(
        "End date cannot be earlier than start date."
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        staff: Number(form.staff),
        leave_type: form.leave_type,
        reason: form.reason.trim(),
        start_date: form.start_date,
        end_date: form.end_date,
        status: form.status,
      };

      if (modalMode === "create") {
        await createLeave(payload);
      } else if (
        modalMode === "edit" &&
        selectedLeave
      ) {
        await updateLeave(
          selectedLeave.id,
          payload
        );
      }

      closeModal();

      await loadData();
    } catch (err) {
      console.error(err);

      setFormError(
        "Unable to save the leave record. Please verify the staff member and leave details."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      setSaving(true);
      setError("");

      await deleteLeave(deleteTarget.id);

      setDeleteTarget(null);

      await loadData();
    } catch (err) {
      console.error(err);

      setError(
        "Unable to delete this leave record."
      );
    } finally {
      setSaving(false);
    }
  }

  function clearFilters() {
    setSearch("");
    setStatusFilter("");
    setLeaveTypeFilter("");
    setStaffFilter("");
  }

  const hasFilters =
    Boolean(search) ||
    Boolean(statusFilter) ||
    Boolean(leaveTypeFilter) ||
    Boolean(staffFilter);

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
                Leave
              </span>
            </div>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Leave Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage staff leave applications,
              monitor approval status and maintain
              a centralized HR leave register.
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

              New Leave Request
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
            title="Total Requests"
            value={leaves.length}
            subtitle="Leave applications"
            icon={FileText}
            iconClass="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Pending"
            value={pendingCount}
            subtitle="Awaiting approval"
            icon={Clock3}
            iconClass="bg-amber-50 text-amber-600"
          />

          <StatCard
            title="Approved"
            value={approvedCount}
            subtitle="Approved requests"
            icon={CheckCircle2}
            iconClass="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Rejected"
            value={rejectedCount}
            subtitle="Rejected requests"
            icon={XCircle}
            iconClass="bg-red-50 text-red-600"
          />

        </div>

        {/* FILTER BAR */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">

            {/* SEARCH */}
            <div className="relative xl:col-span-4">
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
                placeholder="Search staff, role, phone or reason..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* STAFF */}
            <div className="relative xl:col-span-2">
              <select
                value={staffFilter}
                onChange={(event) =>
                  setStaffFilter(
                    event.target.value
                  )
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-9 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  All staff
                </option>

                {staff.map((member) => (
                  <option
                    key={member.id}
                    value={member.id}
                  >
                    {member.staff_id}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {/* LEAVE TYPE */}
            <div className="relative xl:col-span-2">
              <select
                value={leaveTypeFilter}
                onChange={(event) =>
                  setLeaveTypeFilter(
                    event.target.value
                  )
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-9 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  All leave types
                </option>

                {LEAVE_TYPE_OPTIONS.map(
                  (type) => (
                    <option
                      key={type.value}
                      value={type.value}
                    >
                      {type.label}
                    </option>
                  )
                )}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {/* STATUS */}
            <div className="relative xl:col-span-2">
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value
                  )
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-9 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  All statuses
                </option>

                {STATUS_OPTIONS.map(
                  (status) => (
                    <option
                      key={status.value}
                      value={status.value}
                    >
                      {status.label}
                    </option>
                  )
                )}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {/* CLEAR */}
            <div className="xl:col-span-2">
              {hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-full w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-blue-600"
                >
                  Clear Filters
                </button>
              ) : (
                <div className="flex h-full items-center justify-center rounded-xl bg-slate-50 px-3 text-xs text-slate-400">
                  Leave filters
                </div>
              )}
            </div>
          </div>

          {hasFilters && (
            <div className="mt-3 border-t border-slate-100 pt-3">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredLeaves.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {leaves.length}
                </span>{" "}
                leave records
              </p>
            </div>
          )}
        </div>

        {/* TABLE */}
        {loading ? (
          <LoadingTable />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-slate-800">
                  Leave Register
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {filteredLeaves.length} leave request
                  {filteredLeaves.length === 1
                    ? ""
                    : "s"} displayed
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <CalendarDays
                  size={15}
                  className="text-blue-500"
                />

                Staff leave records
              </div>
            </div>

            {filteredLeaves.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <CalendarDays size={26} />
                </div>

                <h3 className="mt-4 font-semibold text-slate-800">
                  No leave records found
                </h3>

                <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                  No leave requests match the
                  current filters.
                </p>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-[1250px] w-full text-left text-sm">

                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">
                        Staff
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Leave Type
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Period
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Days
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Reason
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Status
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Applied
                      </th>

                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredLeaves.map(
                      (item) => (
                        <tr
                          key={item.id}
                          className="transition hover:bg-slate-50"
                        >

                          {/* STAFF */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                                {getStaffName(
                                  item.staff
                                )
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </div>

                              <div>
                                <p className="font-semibold text-slate-800">
                                  {getStaffName(
                                    item.staff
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

                          {/* LEAVE TYPE */}
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getLeaveTypeClasses(
                                item.leave_type
                              )}`}
                            >
                              {getLeaveTypeLabel(
                                item.leave_type
                              )}
                            </span>
                          </td>

                          {/* PERIOD */}
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-slate-700">
                                <CalendarDays
                                  size={15}
                                  className="text-blue-500"
                                />

                                <span className="font-medium">
                                  {formatDate(
                                    item.start_date
                                  )}
                                </span>
                              </div>

                              <div className="pl-5 text-xs text-slate-400">
                                to{" "}
                                {formatDate(
                                  item.end_date
                                )}
                              </div>
                            </div>
                          </td>

                          {/* DAYS */}
                          <td className="px-6 py-4">
                            <span className="font-semibold text-slate-700">
                              {calculateDays(
                                item.start_date,
                                item.end_date
                              )}{" "}
                              day
                              {calculateDays(
                                item.start_date,
                                item.end_date
                              ) === 1
                                ? ""
                                : "s"}
                            </span>
                          </td>

                          {/* REASON */}
                          <td className="max-w-xs px-6 py-4">
                            <p
                              className="line-clamp-2 text-sm text-slate-600"
                              title={item.reason}
                            >
                              {item.reason || "—"}
                            </p>
                          </td>

                          {/* STATUS */}
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClasses(
                                item.status
                              )}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${getStatusDot(
                                  item.status
                                )}`}
                              />

                              {getStatusLabel(
                                item.status
                              )}
                            </span>
                          </td>

                          {/* APPLIED */}
                          <td className="px-6 py-4 text-xs text-slate-500">
                            {formatDateTime(
                              item.applied_at
                            )}
                          </td>

                          {/* ACTIONS */}
                          <td className="px-6 py-4">
                            <div className="flex justify-end gap-2">

                              <button
                                type="button"
                                onClick={() =>
                                  openEditModal(
                                    item
                                  )
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                                title="Edit leave"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget(
                                    item
                                  )
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                title="Delete leave"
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
          <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {modalMode === "create"
                    ? "New Leave Request"
                    : "Edit Leave Request"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {modalMode === "create"
                    ? "Create a leave application for a staff member."
                    : "Update the selected leave application."}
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

                {/* STAFF */}
                <div>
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
                      disabled={saving}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    >
                      <option value="">
                        Select staff member
                      </option>

                      {staff
                        .filter(
                          (member) =>
                            member.is_active ||
                            String(member.id) ===
                              form.staff
                        )
                        .map((member) => (
                          <option
                            key={member.id}
                            value={member.id}
                          >
                            {member.staff_id} —{" "}
                            {member.role}
                          </option>
                        ))}
                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>

                {/* LEAVE TYPE */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Leave Type
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  </label>

                  <div className="relative">
                    <select
                      value={form.leave_type}
                      onChange={(event) =>
                        updateForm(
                          "leave_type",
                          event.target.value
                        )
                      }
                      disabled={saving}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    >
                      {LEAVE_TYPE_OPTIONS.map(
                        (type) => (
                          <option
                            key={type.value}
                            value={type.value}
                          >
                            {type.label}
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

                {/* DATES */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Start Date
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <input
                      type="date"
                      value={form.start_date}
                      onChange={(event) =>
                        updateForm(
                          "start_date",
                          event.target.value
                        )
                      }
                      disabled={saving}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      End Date
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <input
                      type="date"
                      value={form.end_date}
                      onChange={(event) =>
                        updateForm(
                          "end_date",
                          event.target.value
                        )
                      }
                      disabled={saving}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    />
                  </div>

                </div>

                {/* DAYS PREVIEW */}
                {form.start_date &&
                  form.end_date && (
                    <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          size={17}
                          className="text-blue-600"
                        />

                        <div>
                          <p className="text-xs font-semibold text-blue-800">
                            Leave duration
                          </p>

                          <p className="mt-0.5 text-sm font-bold text-blue-700">
                            {calculateDays(
                              form.start_date,
                              form.end_date
                            )}{" "}
                            day
                            {calculateDays(
                              form.start_date,
                              form.end_date
                            ) === 1
                              ? ""
                              : "s"}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                {/* REASON */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Reason
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  </label>

                  <textarea
                    value={form.reason}
                    onChange={(event) =>
                      updateForm(
                        "reason",
                        event.target.value
                      )
                    }
                    disabled={saving}
                    rows={4}
                    placeholder="Enter the reason for this leave request..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />
                </div>

                {/* STATUS */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Status
                  </label>

                  <div className="relative">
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
                      {STATUS_OPTIONS.map(
                        (status) => (
                          <option
                            key={status.value}
                            value={status.value}
                          >
                            {status.label}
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
                    ? "Submit Leave"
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
              Delete Leave Request?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              You are about to delete the leave
              request for{" "}
              <span className="font-semibold text-slate-700">
                {getStaffName(
                  deleteTarget.staff
                )}
              </span>{" "}
              covering{" "}
              <span className="font-semibold text-slate-700">
                {formatDate(
                  deleteTarget.start_date
                )}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-slate-700">
                {formatDate(
                  deleteTarget.end_date
                )}
              </span>
              .
            </p>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-700">
              This action cannot be undone.
              Deleting this leave request will
              permanently remove it from the HR
              leave register.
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

                Delete Leave
              </button>

            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}