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
Clock3,
UserCheck,
UserX,
AlertCircle,
CalendarDays,
LogIn,
LogOut,
ChevronDown,
} from "lucide-react";

import DashboardLayout from "@/app/components/layout/DashboardLayout";

import {
getAttendance,
createAttendance,
updateAttendance,
deleteAttendance,
getStaff,
} from "@/app/lib/api";

interface AttendanceRecord {
id: number;
staff: number;
date: string;
check_in?: string | null;
check_out?: string | null;
status: "PRESENT" | "ABSENT" | "LATE";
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

interface AttendanceForm {
staff: string;
status: "PRESENT" | "ABSENT" | "LATE";
check_in: string;
check_out: string;
}

const EMPTY_FORM: AttendanceForm = {
staff: "",
status: "PRESENT",
check_in: "",
check_out: "",
};

const STATUS_OPTIONS = [
{
value: "PRESENT",
label: "Present",
},
{
value: "LATE",
label: "Late",
},
{
value: "ABSENT",
label: "Absent",
},
] as const;

function getStatusLabel(status: string) {
return (
STATUS_OPTIONS.find(
(item) => item.value === status
)?.label || status
);
}

function getStatusClasses(status: string) {
  switch (status) {
    case "PRESENT":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";

    case "LATE":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";

    case "ABSENT":
      return "bg-red-50 text-red-700 ring-1 ring-red-200";

    default:
      return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
  }
}

function getStatusDot(status: string) {
switch (status) {
case "PRESENT":
return "bg-emerald-500";
case "LATE":
  return "bg-amber-500";

case "ABSENT":
  return "bg-red-500";

default:
  return "bg-slate-400";
}
}

function formatDate(date?: string) {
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

function formatTime(date?: string | null) {
if (!date) return "—";

const parsed = new Date(date);

if (Number.isNaN(parsed.getTime())) {
return date;
}

return parsed.toLocaleTimeString("en-KE", {
hour: "2-digit",
minute: "2-digit",
});
}

function toDateTimeValue(value?: string | null) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60 * 1000);

  return localDate.toISOString().slice(0, 16);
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

export default function AttendancePage() {
  const [attendance, setAttendance] = useState<
    AttendanceRecord[]
  >([]);

  const [staff, setStaff] = useState<StaffMember[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [staffFilter, setStaffFilter] = useState("");

  const [modalMode, setModalMode] =
    useState<ModalMode>(null);

  const [selectedRecord, setSelectedRecord] =
    useState<AttendanceRecord | null>(null);

  const [form, setForm] =
    useState<AttendanceForm>(EMPTY_FORM);

  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] =
    useState<AttendanceRecord | null>(null);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [attendanceData, staffData] =
        await Promise.all([
          getAttendance(),
          getStaff(),
        ]);

      setAttendance(
        Array.isArray(attendanceData)
          ? attendanceData
          : attendanceData?.results || []
      );

      setStaff(
        Array.isArray(staffData)
          ? staffData
          : staffData?.results || []
      );
    } catch (err) {
      console.error(err);

      setError(
        "Unable to load attendance data. Please check your session and backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const presentCount = useMemo(
    () =>
      attendance.filter(
        (item) => item.status === "PRESENT"
      ).length,
    [attendance]
  );

  const lateCount = useMemo(
    () =>
      attendance.filter(
        (item) => item.status === "LATE"
      ).length,
    [attendance]
  );

  const absentCount = useMemo(
    () =>
      attendance.filter(
        (item) => item.status === "ABSENT"
      ).length,
    [attendance]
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

  const filteredAttendance = useMemo(() => {
    const query = search.trim().toLowerCase();

    return attendance.filter((item) => {
      const member = getStaffMember(item.staff);

      const matchesSearch =
        !query ||
        getStaffName(item.staff)
          .toLowerCase()
          .includes(query) ||
        String(item.staff).includes(query) ||
        member?.phone
          ?.toLowerCase()
          .includes(query) ||
        member?.role
          ?.toLowerCase()
          .includes(query);

      const matchesStatus =
        !statusFilter ||
        item.status === statusFilter;

      const matchesStaff =
        !staffFilter ||
        String(item.staff) === staffFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesStaff
      );
    });
  }, [
    attendance,
    staff,
    search,
    statusFilter,
    staffFilter,
  ]);

  function openCreateModal() {
    setSelectedRecord(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalMode("create");
  }

  function openEditModal(
    record: AttendanceRecord
  ) {
    setSelectedRecord(record);

    setForm({
      staff: String(record.staff),
      status: record.status,
      check_in: toDateTimeValue(
        record.check_in
      ),
      check_out: toDateTimeValue(
        record.check_out
      ),
    });

    setFormError("");
    setModalMode("edit");
  }

  function closeModal() {
    if (saving) return;

    setModalMode(null);
    setSelectedRecord(null);
    setForm(EMPTY_FORM);
    setFormError("");
  }

  function updateForm(
    field: keyof AttendanceForm,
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

    if (!form.status) {
      setFormError(
        "Please select an attendance status."
      );
      return;
    }

    if (
      form.check_in &&
      form.check_out &&
      new Date(form.check_out) <
        new Date(form.check_in)
    ) {
      setFormError(
        "Check-out time cannot be earlier than check-in time."
      );
      return;
    }

    try {
      setSaving(true);

      const payload: {
        staff: number;
        status: string;
        check_in?: string | null;
        check_out?: string | null;
      } = {
        staff: Number(form.staff),
        status: form.status,
        check_in: form.check_in
          ? new Date(form.check_in).toISOString()
          : null,
        check_out: form.check_out
          ? new Date(form.check_out).toISOString()
          : null,
      };

      if (modalMode === "create") {
        await createAttendance(payload);
      } else if (
        modalMode === "edit" &&
        selectedRecord
      ) {
        await updateAttendance(
          selectedRecord.id,
          payload
        );
      }

      closeModal();

      await loadData();
    } catch (err) {
      console.error(err);

      setFormError(
        "Unable to save attendance record. Please verify the staff member and attendance details."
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

      await deleteAttendance(
        deleteTarget.id
      );

      setDeleteTarget(null);

      await loadData();
    } catch (err) {
      console.error(err);

      setError(
        "Unable to delete this attendance record."
      );
    } finally {
      setSaving(false);
    }
  }

  function clearFilters() {
    setSearch("");
    setStatusFilter("");
    setStaffFilter("");
  }

  const hasFilters =
    search ||
    statusFilter ||
    staffFilter;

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
                Attendance
              </span>
            </div>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Attendance Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Monitor staff attendance, check-in
              and check-out times, punctuality and
              daily attendance status from one
              centralized workspace.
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

              Record Attendance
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
            title="Total Records"
            value={attendance.length}
            subtitle="Attendance records"
            icon={Users}
            iconClass="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Present"
            value={presentCount}
            subtitle="Staff marked present"
            icon={UserCheck}
            iconClass="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Late"
            value={lateCount}
            subtitle="Late attendance records"
            icon={Clock3}
            iconClass="bg-amber-50 text-amber-600"
          />

          <StatCard
            title="Absent"
            value={absentCount}
            subtitle="Absent records"
            icon={UserX}
            iconClass="bg-red-50 text-red-600"
          />

        </div>

        {/* FILTER BAR */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">

            {/* SEARCH */}
            <div className="relative lg:col-span-5">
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
                placeholder="Search staff ID, role, phone or staff number..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* STAFF */}
            <div className="relative lg:col-span-3">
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

            {/* STATUS */}
            <div className="relative lg:col-span-2">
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
            <div className="lg:col-span-2">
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
                  Attendance filters
                </div>
              )}
            </div>
          </div>

          {hasFilters && (
            <div className="mt-3 border-t border-slate-100 pt-3">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredAttendance.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {attendance.length}
                </span>{" "}
                attendance records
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
                  Attendance Register
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {filteredAttendance.length} attendance record
                  {filteredAttendance.length === 1
                    ? ""
                    : "s"} displayed
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <CalendarDays
                  size={15}
                  className="text-blue-500"
                />

                Staff attendance records
              </div>
            </div>

            {filteredAttendance.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Clock3 size={26} />
                </div>

                <h3 className="mt-4 font-semibold text-slate-800">
                  No attendance records found
                </h3>

                <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                  No attendance records match
                  the current filters.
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
                <table className="min-w-[1050px] w-full text-left text-sm">

                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">
                        Staff
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Date
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Check In
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Check Out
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
                    {filteredAttendance.map(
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

                          {/* DATE */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-slate-600">
                              <CalendarDays
                                size={15}
                                className="text-slate-400"
                              />

                              {formatDate(
                                item.date
                              )}
                            </div>
                          </td>

                          {/* CHECK IN */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-slate-600">
                              <LogIn
                                size={15}
                                className="text-emerald-500"
                              />

                              {formatTime(
                                item.check_in
                              )}
                            </div>
                          </td>

                          {/* CHECK OUT */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-slate-600">
                              <LogOut
                                size={15}
                                className="text-blue-500"
                              />

                              {formatTime(
                                item.check_out
                              )}
                            </div>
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
                                title="Edit attendance"
                              >
                                <Pencil
                                  size={16}
                                />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget(
                                    item
                                  )
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                title="Delete attendance"
                              >
                                <Trash2
                                  size={16}
                                />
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
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {modalMode === "create"
                    ? "Record Attendance"
                    : "Edit Attendance"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {modalMode === "create"
                    ? "Create an attendance record for a staff member."
                    : "Update the selected attendance record."}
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

                    <span>
                      {formError}
                    </span>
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
                            String(
                              member.id
                            ) === form.staff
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

                {/* STATUS */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Attendance Status
                    <span className="ml-1 text-red-500">
                      *
                    </span>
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
                            value={
                              status.value
                            }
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

                {/* CHECK IN / CHECK OUT */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Check In
                    </label>

                    <input
                      type="datetime-local"
                      value={form.check_in}
                      onChange={(event) =>
                        updateForm(
                          "check_in",
                          event.target.value
                        )
                      }
                      disabled={saving}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Check Out
                    </label>

                    <input
                      type="datetime-local"
                      value={form.check_out}
                      onChange={(event) =>
                        updateForm(
                          "check_out",
                          event.target.value
                        )
                      }
                      disabled={saving}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    />
                  </div>

                </div>

                {/* INFO */}
                <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                  <div className="flex gap-2">
                    <CalendarDays
                      size={17}
                      className="mt-0.5 shrink-0 text-blue-600"
                    />

                    <div>
                      <p className="text-xs font-semibold text-blue-800">
                        Attendance date
                      </p>

                      <p className="mt-1 text-xs leading-5 text-blue-700">
                        The attendance date is
                        generated automatically
                        by Django when the record
                        is created.
                      </p>
                    </div>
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
                    ? "Record Attendance"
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
              Delete Attendance Record?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              You are about to delete the
              attendance record for{" "}
              <span className="font-semibold text-slate-700">
                {getStaffName(
                  deleteTarget.staff
                )}
              </span>{" "}
              dated{" "}
              <span className="font-semibold text-slate-700">
                {formatDate(
                  deleteTarget.date
                )}
              </span>
              .
            </p>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-700">
              This action cannot be undone.
              Deleting an attendance record will
              permanently remove it from the HR
              attendance register.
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

                Delete Attendance
              </button>

            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
