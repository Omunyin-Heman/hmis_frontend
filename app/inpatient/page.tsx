
"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  getCurrentUser, getWards, getRooms, getBeds,
  getWardOccupancyDashboard, createWard, updateWard,
  createRoom, updateRoom, createBed, updateBed,
  getAdmissions, reviewAdmission, allocateAdmissionBed,
  confirmAdmissionPlacement, getAvailableBeds, dischargePatient,
  getMealTickets, prepareMealTicket, deliverMealTicket, serveMealTicket,
  getKitchenProduction, createKitchenProduction, generateKitchenProductionTickets,
  getDischargePlans, getDischargeChecklists, getDischargeBarriers,
  getMedicationReconciliations, getMedicationChanges,
  createDischargePlan, updateDischargePlan, markDischargePlanReady,
  updateDischargeChecklist, createDischargeBarrier, updateDischargeBarrier,
  updateMedicationReconciliation, completeMedicationReconciliation,
  approveMedicationReconciliation, createMedicationChange,
  updateMedicationChange,
} from "@/app/lib/api";

type Grant = { module: string; action: string };

type Admission = {
  id: number;
  encounter: number;
  status: string;
  admission_type?: string;
  clinical_indication?: string;
  admission_diagnosis?: number | null;
  diagnosis_code?: string | null;
  diagnosis_name?: string | null;
  diagnosis_description?: string | null;
  admission_date?: string | null;
  discharge_date?: string | null;
  patient_name?: string;
  patient_number?: string;
  attending_clinician?: string | null;
  ward_name?: string;
  room_number?: string;
  bed_number?: string | null;
  active_bed_assignment_id?: number | null;
  placed_at?: string | null;
  placed_by_name?: string | null;
  room?: number | null;
  is_active?: boolean;
};
type DischargePlan = {
  id: number;
  admission: number;
  expected_discharge_date: string;
  destination: string;
  transport_required: boolean;
  caregiver_name?: string;
  caregiver_phone?: string;
  home_support_required?: boolean;
  status: string;
  notes?: string;
};

type DischargeChecklist = {
  id: number;
  plan: number;
  item: string;
  completed: boolean;
  remarks?: string;
};

type DischargeBarrier = {
  id: number;
  plan: number;
  description: string;
  resolved: boolean;
};

type MedicationReconciliation = {
  id: number;
  admission: number;
  status: string;
  notes?: string;
};

type MedicationChange = {
  id: number;
  reconciliation: number;
  medication_name: string;
  home_dose?: string;
  inpatient_dose?: string;
  discharge_dose?: string;
  action: "CONTINUE" | "STOP" | "CHANGE_DOSE" | "NEW";
  reason?: string;
};

type MealTicket = {
  id: number;
  status: string;
  patient_name?: string;
  patient_number?: string;
  meal_date?: string;
  meal_time?: string;
  diet_name?: string;
  ward_name?: string;
  room_number?: string;
  bed_number?: string;
};

type MealProduction = {
  id: number;
  meal_date: string;
  meal_time: string;
  generated_at?: string;
};

type Ward = {
  id: number; name: string; ward_type: string; capacity: number;
  floor?: string; description?: string; is_active: boolean;
};
type Room = {
  id: number; ward: number; room_number: string; room_type?: string;
  capacity: number; is_active: boolean;
};
type Bed = {
  id: number; room: number; bed_number: string; bed_type: string;
  status: string; is_occupied: boolean; oxygen_available: boolean;
  ventilator_available: boolean; monitor_available: boolean; notes?: string;
};

const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm";
const button = "rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
const secondary = "rounded-lg border border-slate-300 px-3 py-2 text-sm";

function rows<T>(value: any): T[] {
  if (Array.isArray(value)) return value;
  return Array.isArray(value?.results) ? value.results : [];
}
function errorText(error: unknown) {
  return error instanceof Error ? error.message : "Request failed.";
}

export default function InpatientManagementPage() {
  const [tab, setTab] = useState("dashboard");
  const [wards, setWards] = useState<Ward[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [occupancy, setOccupancy] = useState<any>(null);
  const [grants, setGrants] = useState<Grant[]>([]);
  const [superuser, setSuperuser] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [dischargePlans, setDischargePlans] = useState<DischargePlan[]>([]);
  const [dischargeChecklists, setDischargeChecklists] = useState<DischargeChecklist[]>([]);
  const [dischargeBarriers, setDischargeBarriers] = useState<DischargeBarrier[]>([]);
  const [medicationReconciliations, setMedicationReconciliations] = useState<MedicationReconciliation[]>([]);
  const [medicationChanges, setMedicationChanges] = useState<MedicationChange[]>([]);
  const [dischargeDataLoadFailed, setDischargeDataLoadFailed] = useState(false);
  const [planAdmissionId, setPlanAdmissionId] = useState("");
  const [planExpectedDate, setPlanExpectedDate] = useState("");
  const [planDestination, setPlanDestination] = useState("HOME");
  const [planTransportRequired, setPlanTransportRequired] = useState(true);
  const [planCaregiverName, setPlanCaregiverName] = useState("");
  const [planCaregiverPhone, setPlanCaregiverPhone] = useState("");
  const [planHomeSupport, setPlanHomeSupport] = useState(false);
  const [planNotes, setPlanNotes] = useState("");
  const [mealTickets, setMealTickets] = useState<MealTicket[]>([]);
  const [productions, setProductions] = useState<MealProduction[]>([]);
  const [facilityId, setFacilityId] = useState<number | null>(null);
  const [productionDate, setProductionDate] = useState(
    () => {
      const today = new Date();
      const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60_000
      );
      return localDate.toISOString().slice(0, 10);
    }
  );
  const [productionMeal, setProductionMeal] = useState("Breakfast");
  const [productionActionId, setProductionActionId] = useState<number | null>(null);
  const [mealTicketActionId, setMealTicketActionId] = useState<number | null>(null);

  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});
  const [allocationAdmissionId, setAllocationAdmissionId] = useState<number | null>(null);
  const [allocationWardId, setAllocationWardId] = useState("");
  const [allocationRoomId, setAllocationRoomId] = useState("");
  const [allocationBedId, setAllocationBedId] = useState("");
  const [availableBeds, setAvailableBeds] = useState<Bed[]>([]);
  const [availableBedsLoading, setAvailableBedsLoading] = useState(false);
  const availableBedsRequestId = useRef(0);

  const [wardId, setWardId] = useState<number | null>(null);
  const [wardName, setWardName] = useState("");
  const [wardType, setWardType] = useState("MEDICAL");
  const [wardCapacity, setWardCapacity] = useState("0");
  const [wardFloor, setWardFloor] = useState("");
  const [wardDescription, setWardDescription] = useState("");
  const [wardActive, setWardActive] = useState(true);

  const [roomId, setRoomId] = useState<number | null>(null);
  const [roomWard, setRoomWard] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [roomType, setRoomType] = useState("");
  const [roomCapacity, setRoomCapacity] = useState("1");
  const [roomActive, setRoomActive] = useState(true);

  const [bedId, setBedId] = useState<number | null>(null);
  const [bedRoom, setBedRoom] = useState("");
  const [bedNumber, setBedNumber] = useState("");
  const [bedType, setBedType] = useState("GENERAL");
  const [bedStatus, setBedStatus] = useState("AVAILABLE");
  const [oxygen, setOxygen] = useState(false);
  const [ventilator, setVentilator] = useState(false);
  const [monitor, setMonitor] = useState(false);
  const [bedNotes, setBedNotes] = useState("");
  const [admissionsLoadFailed, setAdmissionsLoadFailed] = useState(false);

  const can = useCallback((module: string, action: string) =>
    superuser || grants.some(g => g.module === module && g.action === action),
  [superuser, grants]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getCurrentUser();
      const user = response?.user ?? response;
      const userGrants: Grant[] = Array.isArray(user?.access_grants)
        ? user.access_grants : [];
      const isRoot = Boolean(user?.is_superuser);
      const currentFacilityId = Number(user?.facility?.id);
      setFacilityId(
        Number.isInteger(currentFacilityId) && currentFacilityId > 0
          ? currentFacilityId : null
      );
      setGrants(userGrants);
      setSuperuser(isRoot);

      const allowed = (m: string, a: string) =>
        isRoot || userGrants.some(g => g.module === m && g.action === a);

      const results = await Promise.allSettled([
        allowed("clinical_wards", "view") ? getWards() : Promise.resolve(null),
        allowed("clinical_wards", "view") ? getRooms() : Promise.resolve(null),
        allowed("clinical_beds", "view") ? getBeds() : Promise.resolve(null),
        allowed("clinical_wards", "view") && allowed("clinical_beds", "view")
          ? getWardOccupancyDashboard() : Promise.resolve(null),
        allowed("clinical_admissions", "view")
          ? getAdmissions() : Promise.resolve(null),
        (allowed("clinical_kitchen", "view") || allowed("clinical_nursing", "view"))
          ? getMealTickets() : Promise.resolve(null),
        allowed("clinical_kitchen", "view")
          ? getKitchenProduction() : Promise.resolve(null),
        allowed("clinical_discharge", "view")
          ? getDischargePlans() : Promise.resolve(null),
        allowed("clinical_discharge", "view")
          ? getDischargeChecklists() : Promise.resolve(null),
        allowed("clinical_discharge", "view")
          ? getDischargeBarriers() : Promise.resolve(null),
        allowed("clinical_discharge", "view")
          ? getMedicationReconciliations() : Promise.resolve(null),
        allowed("clinical_discharge", "view")
          ? getMedicationChanges() : Promise.resolve(null),
      ]);

      setAdmissionsLoadFailed(
        allowed("clinical_admissions", "view") &&
        results[4].status === "rejected"
      );

      if (!allowed("clinical_wards", "view")) {
        setWards([]);
      } else if (results[0].status === "fulfilled" && results[0].value) {
        setWards(rows<Ward>(results[0].value));
      }

      if (!allowed("clinical_wards", "view")) {
        setRooms([]);
      } else if (results[1].status === "fulfilled" && results[1].value) {
        setRooms(rows<Room>(results[1].value));
      }

      if (!allowed("clinical_beds", "view")) {
        setBeds([]);
      } else if (results[2].status === "fulfilled") {
        setBeds(results[2].value ? rows<Bed>(results[2].value) : []);
      }

      if (results[3].status === "fulfilled") {
        setOccupancy(results[3].value);
      }

      if (!allowed("clinical_admissions", "view")) {
        setAdmissions([]);
      } else if (results[4].status === "fulfilled") {
        setAdmissions(results[4].value ? rows<Admission>(results[4].value) : []);
      }

      if (
        !allowed("clinical_kitchen", "view") &&
        !allowed("clinical_nursing", "view")
      ) {
        setMealTickets([]);
      } else if (results[5].status === "fulfilled") {
        setMealTickets(
          results[5].value ? rows<MealTicket>(results[5].value) : []
        );
      }

      const canViewDischarge = allowed("clinical_discharge", "view");
      setDischargeDataLoadFailed(
        canViewDischarge &&
        results.slice(7, 12).some(result => result.status === "rejected")
      );

      if (!canViewDischarge) {
        setDischargePlans([]);
        setDischargeChecklists([]);
        setDischargeBarriers([]);
        setMedicationReconciliations([]);
        setMedicationChanges([]);
      } else {
        if (results[7].status === "fulfilled") {
          setDischargePlans(rows<DischargePlan>(results[7].value));
        }
        if (results[8].status === "fulfilled") {
          setDischargeChecklists(rows<DischargeChecklist>(results[8].value));
        }
        if (results[9].status === "fulfilled") {
          setDischargeBarriers(rows<DischargeBarrier>(results[9].value));
        }
        if (results[10].status === "fulfilled") {
          setMedicationReconciliations(rows<MedicationReconciliation>(results[10].value));
        }
        if (results[11].status === "fulfilled") {
          setMedicationChanges(rows<MedicationChange>(results[11].value));
        }
      }

      if (!allowed("clinical_kitchen", "view")) {
        setProductions([]);
      } else if (results[6].status === "fulfilled") {
        setProductions(
          results[6].value ? rows<MealProduction>(results[6].value) : []
        );
      }

      if (allowed("clinical_admissions", "view") &&
          !allowed("clinical_wards", "view") &&
          !allowed("clinical_beds", "view")) {
        setTab("admissions");
      }

      const failures = results.filter(r => r.status === "rejected") as PromiseRejectedResult[];
      if (failures.length) setError(failures.map(f => errorText(f.reason)).join(" | "));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function save(event: FormEvent, operation: () => Promise<unknown>, message: string, reset: () => void) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await operation();
      reset();
      setNotice(message);
      await load();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }


  async function handleMealTicketAction(
    ticket: MealTicket,
    action: "prepare" | "deliver" | "serve"
  ) {
    const requiredModule = action === "serve"
      ? "clinical_nursing"
      : "clinical_kitchen";

    if (!can(requiredModule, "update")) return;

    const actionLabel = action === "prepare"
      ? "prepare"
      : action === "deliver"
        ? "mark as delivered"
        : "mark as served";

    if (!window.confirm(
      `Confirm ${actionLabel} for ${ticket.patient_name || "this patient's"} ${ticket.meal_time || "meal"}?`
    )) return;

    setMealTicketActionId(ticket.id);
    setError("");
    setNotice("");

    try {
      if (action === "prepare") {
        await prepareMealTicket(ticket.id);
      } else if (action === "deliver") {
        await deliverMealTicket(ticket.id);
      } else {
        await serveMealTicket(ticket.id);
      }

      setNotice(`Meal ticket #${ticket.id} successfully ${action === "prepare" ? "prepared" : action === "deliver" ? "delivered" : "served"}.`);
      await load();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setMealTicketActionId(null);
    }
  }

  async function createProduction(event: FormEvent) {
    event.preventDefault();

    if (!can("clinical_kitchen", "create")) return;
    if (!facilityId) {
      setError("Your user account has no assigned facility. Kitchen production cannot be created.");
      return;
    }

    await save(
      event,
      () => createKitchenProduction({
        facility: facilityId,
        meal_date: productionDate,
        meal_time: productionMeal,
      }),
      "Kitchen production created. Generate its meal tickets when ready.",
      () => {}
    );
  }

  async function generateProductionTickets(production: MealProduction) {
    if (!can("clinical_kitchen", "create")) return;

    if (!window.confirm(
      `Generate meal tickets for ${production.meal_date} â€” ${production.meal_time}? Existing tickets for this production will not be duplicated.`
    )) return;

    setProductionActionId(production.id);
    setError("");
    setNotice("");

    try {
      const result: any = await generateKitchenProductionTickets(production.id);
      const created = Number(result?.created_count ?? 0);
      const skipped = result?.skipped ?? {};
      const skippedSummary = Object.entries(skipped)
        .filter(([, count]) => Number(count) > 0)
        .map(([reason, count]) => `${reason.replaceAll("_", " ")}: ${count}`)
        .join(", ");

      setNotice(
        `Generated ${created} meal ticket(s).` +
        (skippedSummary ? ` Skipped: ${skippedSummary}.` : "")
      );
      await load();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setProductionActionId(null);
    }
  }

  async function refreshAvailableBeds(ward: number, room: number) {
    const requestId = ++availableBedsRequestId.current;

    setError("");
    setAvailableBeds([]);
    setAllocationBedId("");
    setAvailableBedsLoading(true);

    try {
      const response = await getAvailableBeds(ward, room);

      if (requestId !== availableBedsRequestId.current) return;

      setAvailableBeds(rows<Bed>(response));
    } catch (e) {
      if (requestId !== availableBedsRequestId.current) return;

      setError(errorText(e));
    } finally {
      if (requestId === availableBedsRequestId.current) {
        setAvailableBedsLoading(false);
      }
    }
  }

  async function handleAdmissionReview(
    admission: Admission,
    decision: "APPROVE" | "REJECT"
  ) {
    const notes = (reviewNotes[admission.id] ?? "").trim();

    if (decision === "REJECT" && !notes) {
      setError("A reason is required when rejecting an admission request.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await reviewAdmission(admission.id, {
        decision,
        review_notes: notes,
      });
      await load();
      setNotice(decision === "APPROVE"
        ? "Admission request approved."
        : "Admission request rejected.");
      setReviewNotes(current => ({ ...current, [admission.id]: "" }));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function handleBedAllocation(admission: Admission) {
    if (!allocationWardId || !allocationRoomId || !allocationBedId) {
      setError("Select a ward, room and available bed before allocating.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await allocateAdmissionBed(admission.id, Number(allocationBedId));
      setAllocationAdmissionId(null);
      availableBedsRequestId.current += 1;
      setAvailableBedsLoading(false);
      setAllocationWardId("");
      setAllocationRoomId("");
      setAllocationBedId("");
      setAvailableBeds([]);
      await load();
      setNotice("Bed allocated. Confirm physical placement after the patient arrives at the receiving ward.");
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function handlePlacementConfirmation(admission: Admission) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      await confirmAdmissionPlacement(admission.id);
      await load();
      setNotice("Patient placement confirmed.");
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  const wardOptions = ["MEDICAL", "SURGICAL", "PEDIATRIC", "MATERNITY", "ICU", "HDU", "NICU", "ER", "ISOLATION"];
  const bedTypes = ["GENERAL", "ICU", "HDU", "NICU", "ISOLATION", "PRIVATE", "VIP"];
  const bedStatuses = ["AVAILABLE", "CLEANING", "RESERVED", "MAINTENANCE", "OUT_OF_SERVICE"];

  const wardLabel = (id: number) => wards.find(w => w.id === id)?.name ?? `Ward #${id}`;
  const roomLabel = (id: number) => {
    const room = rooms.find(r => r.id === id);
    return room ? `${wardLabel(room.ward)} / ${room.room_number}` : `Room #${id}`;
  };

  function resetWard() {
    setWardId(null); setWardName(""); setWardType("MEDICAL");
    setWardCapacity("0"); setWardFloor(""); setWardDescription(""); setWardActive(true);
  }
  function resetRoom() {
    setRoomId(null); setRoomWard(""); setRoomNumber(""); setRoomType("");
    setRoomCapacity("1"); setRoomActive(true);
  }
  function resetBed() {
    setBedId(null); setBedRoom(""); setBedNumber(""); setBedType("GENERAL");
    setBedStatus("AVAILABLE"); setOxygen(false); setVentilator(false);
    setMonitor(false); setBedNotes("");
  }

  function resetDischargePlanForm() {
    setPlanAdmissionId("");
    setPlanExpectedDate("");
    setPlanDestination("HOME");
    setPlanTransportRequired(true);
    setPlanCaregiverName("");
    setPlanCaregiverPhone("");
    setPlanHomeSupport(false);
    setPlanNotes("");
  }

  const tabs = [
    ["admissions", "Admission Queue", can("clinical_admissions", "view")],
    ["active", "Active Inpatient List", can("clinical_admissions", "view")],
    ["discharge", "Discharge Management", can("clinical_discharge", "view")],
    ["dashboard", "Occupancy Dashboard", can("clinical_wards", "view") && can("clinical_beds", "view")],
    ["wards", "Ward Configuration", can("clinical_wards", "view") || can("clinical_wards", "create") || can("clinical_wards", "update")],
    ["rooms", "Room Management", can("clinical_wards", "view") || can("clinical_wards", "create") || can("clinical_wards", "update")],
    ["beds", "Bed Management", can("clinical_beds", "view") || can("clinical_beds", "create") || can("clinical_beds", "update")],
    ["meals", "Kitchen & Meal Management", can("clinical_kitchen", "view") || can("clinical_nursing", "view")],
  ] as const;
  const visibleTabs = tabs.filter(t => t[2]);

  useEffect(() => {
    if (
      visibleTabs.length > 0 &&
      !visibleTabs.some(([id]) => id === tab)
    ) {
      setTab(visibleTabs[0][0]);
    }
  }, [tab, visibleTabs.length, visibleTabs[0]?.[0]]);

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inpatient Management</h1>
          <p className="mt-1 text-sm text-slate-600">Configure wards, rooms and beds and monitor facility occupancy.</p>
        </div>
        <button className={secondary} onClick={() => void load()} disabled={loading || busy}>Refresh</button>
      </header>

      {error && <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      {notice && <div role="status" className="rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-800">{notice}</div>}

      {loading ? <p>Loading inpatient management...</p> : visibleTabs.length === 0 ? (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">Your account has no inpatient management grants. Ask an administrator to assign the required access.</p>
      ) : <>
        <nav className="flex flex-wrap gap-2 border-b pb-3">
          {visibleTabs.map(([id, label]) => <button key={id} onClick={() => setTab(id)}
            className={tab === id ? button : secondary}>{label}</button>)}
        </nav>

        {tab === "admissions" && can("clinical_admissions", "view") && (
          <section className="space-y-4">
            <div className="rounded-xl border bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">Admission Queue</h2>
                  <p className="text-sm text-slate-600">
                    Review requests, allocate beds and confirm physical placement.
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium">
                  {admissions.length} request(s)
                </span>
              </div>
            </div>

            {admissions.length === 0 ? (
              <div className="rounded-xl border bg-white p-6 text-sm text-slate-600">
                {admissionsLoadFailed
                  ? "Unable to load admission requests. Please refresh and try again."
                  : "No admission requests are currently available for your facility."}
              </div>
            ) : (
              <div className="space-y-4">
                {admissions.map(admission => {
                  const status = String(admission.status ?? "").toUpperCase();
                  const pending = ["REQUESTED"].includes(status);
                  const approved = status === "APPROVED";
                  const allocated = status === "ALLOCATED";
                  const terminal = ["REJECTED", "DISCHARGED", "CANCELLED", "ADMITTED"].includes(status);
                  const selectedWard = Number(allocationWardId);
                  const roomsForWard = rooms.filter(
                    room => room.ward === selectedWard && room.is_active
                  );

                  return (
                    <article key={admission.id} className="rounded-xl border bg-white p-4 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {admission.patient_name || `Encounter #${admission.encounter}`}
                          </h3>
                          <p className="text-xs text-slate-500">
                            Admission #{admission.id} Â· Encounter #{admission.encounter}
                          </p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">
                          {status.replaceAll("_", " ")}
                        </span>
                      </div>

                      <div className="grid gap-3 text-sm md:grid-cols-2">
                        <div>
                          <p className="text-xs text-slate-500">Admission type</p>
                          <p>{admission.admission_type || "Not specified"}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Current placement</p>
                          <p>
                            {admission.ward_name || "Not allocated"}
                            {admission.room_number ? ` / ${admission.room_number}` : ""}
                          </p>
                        </div>
                        <div className="md:col-span-2">
                          <p className="text-xs text-slate-500">Clinical indication</p>
                          <p className="whitespace-pre-wrap">
                            {admission.clinical_indication || "Not provided"}
                          </p>
                        </div>
                      </div>

                      {pending && can("clinical_admissions", "review") && (
                        <div className="space-y-3 border-t pt-3">
                          <label className="block text-sm font-medium">
                            Review notes
                            <textarea
                              className={input}
                              rows={2}
                              value={reviewNotes[admission.id] ?? ""}
                              onChange={e => setReviewNotes(current => ({
                                ...current,
                                [admission.id]: e.target.value,
                              }))}
                              placeholder="Enter review notes; required for rejection."
                            />
                          </label>
                          <div className="flex flex-wrap gap-2">
                            <button
                              className={button}
                              disabled={busy}
                              onClick={() => void handleAdmissionReview(admission, "APPROVE")}
                            >
                              Approve request
                            </button>
                            <button
                              className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                              disabled={busy || !(reviewNotes[admission.id] ?? "").trim()}
                              onClick={() => void handleAdmissionReview(admission, "REJECT")}
                            >
                              Reject request
                            </button>
                          </div>
                        </div>
                      )}

                      {approved && can("clinical_admissions", "allocate_bed") && (
                        <div className="space-y-3 border-t pt-3">
                          {allocationAdmissionId !== admission.id ? (
                            <button
                              className={button}
                              disabled={busy || !can("clinical_wards", "view")}
                              title={!can("clinical_wards", "view")
                                ? "Ward catalogue viewing permission is required."
                                : ""}
                              onClick={() => {
                                setAllocationAdmissionId(admission.id);
                                availableBedsRequestId.current += 1;
                                setAvailableBedsLoading(false);
                                setAllocationWardId("");
                                setAllocationRoomId("");
                                setAllocationBedId("");
                                setAvailableBeds([]);
                                setError("");
                              }}
                            >
                              Allocate ward, room and bed
                            </button>
                          ) : (
                            <div className="space-y-3 rounded-lg bg-slate-50 p-3">
                              <h4 className="font-semibold text-sm">Receiving ward allocation</h4>

                              <div className="grid gap-3 md:grid-cols-3">
                                <label className="text-sm">
                                  Ward
                                  <select
                                    className={input}
                                    value={allocationWardId}
                                    onChange={e => {
                                      const value = e.target.value;
                                      availableBedsRequestId.current += 1;
                                      setAvailableBedsLoading(false);
                                      setAllocationWardId(value);
                                      setAllocationRoomId("");
                                      setAllocationBedId("");
                                      setAvailableBeds([]);
                                    }}
                                  >
                                    <option value="">Select ward</option>
                                    {wards.filter(w => w.is_active).map(w => (
                                      <option key={w.id} value={w.id}>{w.name}</option>
                                    ))}
                                  </select>
                                </label>

                                <label className="text-sm">
                                  Room
                                  <select
                                    className={input}
                                    value={allocationRoomId}
                                    disabled={!allocationWardId}
                                    onChange={e => {
                                      const value = e.target.value;
                                      availableBedsRequestId.current += 1;
                                      setAvailableBedsLoading(false);
                                      setAllocationRoomId(value);
                                      setAllocationBedId("");
                                      if (allocationWardId && value) {
                                        void refreshAvailableBeds(
                                          Number(allocationWardId),
                                          Number(value)
                                        );
                                      } else {
                                        setAvailableBeds([]);
                                      }
                                    }}
                                  >
                                    <option value="">Select room</option>
                                    {roomsForWard.map(room => (
                                      <option key={room.id} value={room.id}>
                                        {room.room_number}
                                      </option>
                                    ))}
                                  </select>
                                </label>

                                <label className="text-sm">
                                  Available bed
                                  <select
                                    className={input}
                                    value={allocationBedId}
                                    disabled={!allocationRoomId || availableBeds.length === 0}
                                    onChange={e => setAllocationBedId(e.target.value)}
                                  >
                                    <option value="">Select available bed</option>
                                    {availableBeds.map(bed => (
                                      <option key={bed.id} value={bed.id}>
                                        {bed.bed_number} ({bed.bed_type})
                                      </option>
                                    ))}
                                  </select>
                                </label>
                              </div>

                              {allocationRoomId && availableBedsLoading && (
                                <p className="text-xs text-slate-500">
                                  Loading available beds...
                                </p>
                              )}

                              {allocationRoomId && !availableBedsLoading && availableBeds.length === 0 && !error && (
                                <p className="text-xs text-amber-700">
                                  No available beds were returned for this room.
                                </p>
                              )}

                              <div className="flex flex-wrap gap-2">
                                <button
                                  className={button}
                                  disabled={busy || !allocationBedId}
                                  onClick={() => void handleBedAllocation(admission)}
                                >
                                  Confirm bed allocation
                                </button>
                                <button
                                  type="button"
                                  className={secondary}
                                  disabled={busy}
                                  onClick={() => {
                                    setAllocationAdmissionId(null);
                                    availableBedsRequestId.current += 1;
                                    setAvailableBedsLoading(false);
                                    setAllocationWardId("");
                                    setAllocationRoomId("");
                                    setAllocationBedId("");
                                    setAvailableBeds([]);
                                  }}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {allocated && can("clinical_admissions", "confirm_placement") && (
                        <div className="border-t pt-3">
                          <p className="mb-2 text-sm text-amber-800">
                            Bed allocated. Confirm only after the patient has physically arrived at the receiving ward and been placed.
                          </p>
                          <button
                            className={button}
                            disabled={busy}
                            onClick={() => void handlePlacementConfirmation(admission)}
                          >
                            Confirm physical placement
                          </button>
                        </div>
                      )}

                      {status === "PLACED" && (
                        <p className="border-t pt-3 text-sm text-green-700">
                          Patient placement confirmed. Continue ongoing inpatient care through the encounter workspace.
                        </p>
                      )}

                      {terminal && (
                        <p className="border-t pt-3 text-sm text-slate-500">
                          This admission is no longer awaiting queue action.
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {tab === "active" && can("clinical_admissions", "view") && (
          <section className="space-y-4">
            <div className="rounded-xl border bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">Active Inpatient List</h2>
                  <p className="text-sm text-slate-600">
                    Patients whose physical placement has been confirmed.
                  </p>
                </div>
                <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-800">
                  {admissions.filter(a => a.status?.toUpperCase() === "PLACED").length} active inpatient(s)
                </span>
              </div>
            </div>

            {admissions.filter(a => a.status?.toUpperCase() === "PLACED").length === 0 ? (
              <div className="rounded-xl border bg-white p-6 text-sm text-slate-600">
                No currently placed inpatients.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border bg-white">
                <table className="w-full min-w-[1100px] text-left text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      {[
                        "Patient",
                        "Patient number",
                        "Admission",
                        "Ward",
                        "Room",
                        "Bed",
                        "Diagnosis",
                        "Attending clinician",
                        "Placed at",
                        "Actions",
                      ].map(label => (
                        <th key={label} className="p-3 font-semibold">
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {admissions
                      .filter(a => a.status?.toUpperCase() === "PLACED")
                      .map(admission => (
                        <tr key={admission.id} className="border-t">
                          <td className="p-3 font-medium">
                            {admission.patient_name || "Patient"}
                          </td>
                          <td className="p-3">
                            {admission.patient_number || "â€”"}
                          </td>
                          <td className="p-3">
                            <div>#{admission.id}</div>
                            <div className="text-xs text-slate-500">
                              {admission.admission_date
                                ? new Date(admission.admission_date).toLocaleString()
                                : "Date unavailable"}
                            </div>
                          </td>
                          <td className="p-3">{admission.ward_name || "â€”"}</td>
                          <td className="p-3">{admission.room_number || "â€”"}</td>
                          <td className="p-3 font-medium">
                            {admission.bed_number || "â€”"}
                          </td>
                          <td className="p-3">
                            <div className="font-medium">
                              {admission.diagnosis_code || "â€”"}
                            </div>
                            <div>{admission.diagnosis_name || "Diagnosis unavailable"}</div>
                            {admission.diagnosis_description && (
                              <div className="mt-1 text-xs text-slate-500">
                                {admission.diagnosis_description}
                              </div>
                            )}
                          </td>
                          <td className="p-3">
                            {admission.attending_clinician || "â€”"}
                          </td>
                          <td className="p-3">
                            {admission.placed_at
                              ? new Date(admission.placed_at).toLocaleString()
                              : "â€”"}
                          </td>

                          <td className="p-3">
                            {can("clinical_discharge", "view") && (
  <button
    type="button"
    className={secondary}
    onClick={() => setTab("discharge")}
  >
    Manage discharge
  </button>
)}
                          </td>
</tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === "discharge" && can("clinical_discharge", "view") && (
          <section className="space-y-4">
            <div className="rounded-xl border bg-white p-4">
              <h2 className="text-lg font-semibold">Discharge Management</h2>
              <p className="mt-1 text-sm text-slate-600">
                Manage discharge plans, clinical checklist items, outstanding
                barriers and medication reconciliation before authorizing discharge.
              </p>
            </div>

            {dischargeDataLoadFailed && (
              <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                Some discharge information could not be loaded. Refresh before making discharge decisions.
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border bg-white p-4">
                <p className="text-sm text-slate-500">Active admissions</p>
                <p className="mt-1 text-2xl font-semibold">
                  {admissions.filter(a => a.status?.toUpperCase() === "PLACED").length}
                </p>
              </div>
              <div className="rounded-xl border bg-white p-4">
                <p className="text-sm text-slate-500">Discharge plans</p>
                <p className="mt-1 text-2xl font-semibold">{dischargePlans.length}</p>
              </div>
              <div className="rounded-xl border bg-white p-4">
                <p className="text-sm text-slate-500">Unresolved barriers</p>
                <p className="mt-1 text-2xl font-semibold">
                  {dischargeBarriers.filter(b => !b.resolved).length}
                </p>
              </div>
              <div className="rounded-xl border bg-white p-4">
                <p className="text-sm text-slate-500">Pending medication reviews</p>
                <p className="mt-1 text-2xl font-semibold">
                  {medicationReconciliations.filter(r => r.status === "PENDING").length}
                </p>
              </div>
            </div>

            {can("clinical_discharge", "create") && (
              <form
                className="space-y-4 rounded-xl border bg-white p-4"
                onSubmit={event => save(
                  event,
                  () => createDischargePlan({
                    admission: Number(planAdmissionId),
                    expected_discharge_date: planExpectedDate,
                    destination: planDestination as
                      "HOME" | "TRANSFER" | "REHAB" | "NURSING_HOME" | "HOSPICE" | "OTHER",
                    transport_required: planTransportRequired,
                    caregiver_name: planCaregiverName.trim(),
                    caregiver_phone: planCaregiverPhone.trim(),
                    home_support_required: planHomeSupport,
                    notes: planNotes.trim(),
                  }),
                  "Discharge plan created. Default checklist and medication reconciliation were initialized by the backend.",
                  resetDischargePlanForm
                )}
              >
                <div>
                  <h3 className="font-semibold">Create discharge plan</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Only placed inpatients without an existing discharge plan are eligible.
                  </p>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <label className="text-sm">
                    Inpatient
                    <select
                      className={input}
                      value={planAdmissionId}
                      onChange={event => setPlanAdmissionId(event.target.value)}
                      required
                    >
                      <option value="">Select placed inpatient</option>
                      {admissions
                        .filter(admission =>
                          admission.status?.toUpperCase() === "PLACED" &&
                          !dischargePlans.some(plan => plan.admission === admission.id)
                        )
                        .map(admission => (
                          <option key={admission.id} value={admission.id}>
                            {admission.patient_name || "Patient"} — Admission #{admission.id}
                          </option>
                        ))}
                    </select>
                  </label>

                  <label className="text-sm">
                    Expected discharge date
                    <input
                      className={input}
                      type="date"
                      value={planExpectedDate}
                      onChange={event => setPlanExpectedDate(event.target.value)}
                      required
                    />
                  </label>

                  <label className="text-sm">
                    Discharge destination
                    <select
                      className={input}
                      value={planDestination}
                      onChange={event => setPlanDestination(event.target.value)}
                    >
                      <option value="HOME">Home</option>
                      <option value="TRANSFER">Transfer</option>
                      <option value="REHAB">Rehabilitation</option>
                      <option value="NURSING_HOME">Nursing home</option>
                      <option value="HOSPICE">Hospice</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </label>

                  <label className="text-sm">
                    Caregiver name
                    <input
                      className={input}
                      value={planCaregiverName}
                      onChange={event => setPlanCaregiverName(event.target.value)}
                    />
                  </label>

                  <label className="text-sm">
                    Caregiver phone
                    <input
                      className={input}
                      value={planCaregiverPhone}
                      onChange={event => setPlanCaregiverPhone(event.target.value)}
                    />
                  </label>

                  <div className="space-y-3 pt-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={planTransportRequired}
                        onChange={event => setPlanTransportRequired(event.target.checked)}
                      />
                      Transport required
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={planHomeSupport}
                        onChange={event => setPlanHomeSupport(event.target.checked)}
                      />
                      Home support required
                    </label>
                  </div>

                  <label className="text-sm md:col-span-2">
                    Discharge planning notes
                    <textarea
                      className={input}
                      rows={3}
                      value={planNotes}
                      onChange={event => setPlanNotes(event.target.value)}
                    />
                  </label>
                </div>

                <button
                  className={button}
                  disabled={
                    busy ||
                    !planAdmissionId ||
                    !planExpectedDate ||
                    !admissions.some(admission =>
                      admission.id === Number(planAdmissionId) &&
                      admission.status?.toUpperCase() === "PLACED"
                    ) ||
                    dischargePlans.some(plan => plan.admission === Number(planAdmissionId))
                  }
                >
                  Create discharge plan
                </button>
              </form>
            )}
            <div className="overflow-x-auto rounded-xl border bg-white">
              <div className="border-b p-4">
                <h3 className="font-semibold">Placed inpatients and discharge status</h3>
              </div>
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-3">Patient</th>
                    <th className="p-3">Admission</th>
                    <th className="p-3">Ward / Bed</th>
                    <th className="p-3">Plan status</th>
                    <th className="p-3">Medication reconciliation</th>
                    <th className="p-3">Checklist</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {admissions
                    .filter(a => a.status?.toUpperCase() === "PLACED")
                    .map(admission => {
                      const plan = dischargePlans.find(p => p.admission === admission.id);
                      const reconciliation = medicationReconciliations.find(
                        r => r.admission === admission.id
                      );
                      const checklist = plan
                        ? dischargeChecklists.filter(c => c.plan === plan.id)
                        : [];
                      const incomplete = checklist.filter(c => !c.completed).length;

                      return (
                        <tr key={admission.id} className="border-t">
                          <td className="p-3 font-medium">
                            {admission.patient_name || "Patient"}
                            <div className="text-xs text-slate-500">
                              {admission.patient_number || "Number unavailable"}
                            </div>
                          </td>
                          <td className="p-3">#{admission.id}</td>
                          <td className="p-3">
                            {admission.ward_name || "Ward unavailable"}
                            <div className="text-xs text-slate-500">
                              {admission.bed_number || "Bed unavailable"}
                            </div>
                          </td>
                          <td className="p-3">{plan?.status || "No plan"}</td>
                          <td className="p-3">
                            {reconciliation?.status || "Not available"}
                          </td>
                          <td className="p-3">
                            {plan
                              ? `${checklist.length - incomplete}/${checklist.length} completed`
                              : "No checklist"}
                          </td>
                          <td className="p-3">
                            {plan?.status === "READY" &&
                              can("clinical_admissions", "discharge") && (
                                <button
                                  type="button"
                                  className={button}
                                  disabled={busy}
                                  onClick={async () => {
                                    const confirmed = window.confirm(
                                      "Confirm final discharge for this patient? " +
                                      "The server will validate all discharge requirements " +
                                      "and release the assigned bed."
                                    );

                                    if (!confirmed) return;

                                    setBusy(true);
                                    setError("");
                                    setNotice("");

                                    try {
                                      await dischargePatient(admission.encounter);
                                      setNotice("Patient discharged successfully.");
                                      await load();
                                    } catch (e) {
                                      setError(errorText(e));
                                    } finally {
                                      setBusy(false);
                                    }
                                  }}
                                >
                                  Discharge patient
                                </button>
                              )}

                            {plan?.status !== "READY" && (
                              <span className="text-xs text-slate-500">
                                Plan must be ready
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  {admissions.filter(a => a.status?.toUpperCase() === "PLACED").length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-5 text-center text-slate-500">
                        No currently placed inpatients.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {can("clinical_discharge", "update") && dischargePlans.length > 0 && (
              <div className="space-y-3 rounded-xl border bg-white p-4">
                <div>
                  <h3 className="font-semibold">Discharge checklist management</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Complete each required item after the corresponding clinical task
                    has actually been performed.
                  </p>
                </div>

                {dischargePlans.map(plan => {
                  const items = dischargeChecklists.filter(
                    item => item.plan === plan.id
                  );
                  const editable = plan.status === "PLANNED";

                  return (
                    <div key={plan.id} className="rounded-lg border p-3">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="font-medium">
                          {admissions.find(a => a.id === plan.admission)?.patient_name ||
                            "Patient"} — Admission #{plan.admission}
                        </div>
                        <span className="text-xs text-slate-500">
                          Plan: {plan.status}
                        </span>
                      </div>

                      {items.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          No checklist items are available for this plan.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {items.map(item => (
                            <form
                              key={item.id}
                              className="flex flex-wrap items-center justify-between gap-2 border-t pt-2"
                              onSubmit={event => save(
                                event,
                                () => updateDischargeChecklist(item.id, {
                                  completed: !item.completed,
                                }),
                                `Checklist item "${item.item}" updated.`,
                                () => {}
                              )}
                            >
                              <div className="min-w-0 flex-1">
                                <p className={`text-sm ${item.completed ? "text-slate-500 line-through" : "font-medium"}`}>
                                  {item.item}
                                </p>
                                {item.remarks && (
                                  <p className="mt-1 text-xs text-slate-500">
                                    Remarks: {item.remarks}
                                  </p>
                                )}
                              </div>

                              <button
                                type="submit"
                                className={secondary}
                                disabled={busy || !editable}
                              >
                                {item.completed ? "Reopen item" : "Mark complete"}
                              </button>
                            </form>
                          ))}
                        </div>
                      )}

                      {editable && can("clinical_discharge", "update") && (
                        <div className="mt-3 border-t pt-3">
                          <button
                            type="button"
                            className={button}
                            disabled={busy}
                            onClick={async () => {
                              if (!window.confirm(
                                "Submit this discharge plan for readiness validation? " +
                                "The backend will check the checklist, barriers and medication reconciliation."
                              )) {
                                return;
                              }

                              setBusy(true);
                              setError("");
                              setNotice("");

                              try {
                                await markDischargePlanReady(plan.id);
                                setNotice("Discharge plan marked ready.");
                                await load();
                              } catch (e) {
                                setError(errorText(e));
                              } finally {
                                setBusy(false);
                              }
                            }}
                          >
                            Mark plan ready
                          </button>
                          <p className="mt-2 text-xs text-slate-500">
                            Readiness is validated by the server. All required checklist
                            items, resolved barriers and approved medication reconciliation
                            are required.
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {dischargePlans.length > 0 && (
              <div className="space-y-3 rounded-xl border bg-white p-4">
                <div>
                  <h3 className="font-semibold">Discharge barrier management</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Record unresolved issues that must be addressed before discharge.
                    Resolve a barrier only after the issue has actually been addressed.
                  </p>
                </div>

                {dischargePlans.map(plan => {
                  const barriers = dischargeBarriers.filter(
                    barrier => barrier.plan === plan.id
                  );
                  const editable = plan.status === "PLANNED";

                  return (
                    <div key={plan.id} className="space-y-3 rounded-lg border p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-medium">
                          {admissions.find(a => a.id === plan.admission)?.patient_name ||
                            "Patient"} — Admission #{plan.admission}
                        </div>
                        <span className="text-xs text-slate-500">
                          Plan: {plan.status}
                        </span>
                      </div>

                      {barriers.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          No barriers recorded for this plan.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {barriers.map(barrier => (
                            <div
                              key={barrier.id}
                              className="flex flex-wrap items-center justify-between gap-2 border-t pt-2"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium">
                                  {barrier.description}
                                </p>
                                <p className={`text-xs ${barrier.resolved ? "text-green-700" : "text-amber-700"}`}>
                                  {barrier.resolved ? "Resolved" : "Unresolved"}
                                </p>
                              </div>

                              {can("clinical_discharge", "update") && (
                                <button
                                  type="button"
                                  className={secondary}
                                  disabled={busy || !editable}
                                  onClick={() => {
                                    const nextResolved = !barrier.resolved;
                                    setBusy(true);
                                    setError("");
                                    setNotice("");
                                    updateDischargeBarrier(barrier.id, {
                                      resolved: nextResolved,
                                    })
                                      .then(async () => {
                                        setNotice(
                                          nextResolved
                                            ? "Discharge barrier marked resolved."
                                            : "Discharge barrier reopened."
                                        );
                                        await load();
                                      })
                                      .catch(e => setError(errorText(e)))
                                      .finally(() => setBusy(false));
                                  }}
                                >
                                  {barrier.resolved ? "Reopen barrier" : "Mark resolved"}
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {can("clinical_discharge", "create") && editable && (
                        <form
                          className="flex flex-col gap-2 border-t pt-3 sm:flex-row"
                          onSubmit={event => {
                            const form = event.currentTarget;
                            const description = String(
                              new FormData(form).get("description") || ""
                            ).trim();

                            if (!description) {
                              event.preventDefault();
                              return;
                            }

                            save(
                              event,
                              () => createDischargeBarrier({
                                plan: plan.id,
                                description,
                              }),
                              "Discharge barrier recorded.",
                              () => form.reset()
                            );
                          }}
                        >
                          <input
                            className={input}
                            name="description"
                            placeholder="Describe the unresolved barrier"
                            aria-label="Discharge barrier description"
                            required
                            maxLength={2000}
                          />
                          <button
                            type="submit"
                            className={button}
                            disabled={busy}
                          >
                            Add barrier
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {dischargePlans.length > 0 && (
              <div className="space-y-3 rounded-xl border bg-white p-4">
                <div>
                  <h3 className="font-semibold">Medication reconciliation</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Reconcile home, inpatient and intended discharge medicines.
                    Complete and approve the review only after clinical verification.
                  </p>
                </div>

                {dischargePlans.map(plan => {
                  const reconciliation = medicationReconciliations.find(
                    item => item.admission === plan.admission
                  );
                  const changes = reconciliation
                    ? medicationChanges.filter(
                        item => item.reconciliation === reconciliation.id
                      )
                    : [];
                  const editable = plan.status === "PLANNED";
                  const pending = reconciliation?.status === "PENDING";

                  return (
                    <div key={plan.id} className="space-y-3 rounded-lg border p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-medium">
                          {admissions.find(a => a.id === plan.admission)?.patient_name ||
                            "Patient"} — Admission #{plan.admission}
                        </div>
                        <span className="text-xs text-slate-500">
                          Reconciliation: {reconciliation?.status || "Not available"}
                        </span>
                      </div>

                      {!reconciliation ? (
                        <p className="text-sm text-amber-700">
                          No medication reconciliation record is available for this admission.
                        </p>
                      ) : (
                        <>
                          {can("clinical_discharge", "update") && pending && editable ? (
                            <form
                              className="space-y-2"
                              onSubmit={event => {
                                const form = event.currentTarget;
                                const notes = String(
                                  new FormData(form).get("notes") || ""
                                );

                                save(
                                  event,
                                  () => updateMedicationReconciliation(
                                    reconciliation.id,
                                    { notes }
                                  ),
                                  "Medication reconciliation notes saved.",
                                  () => {}
                                );
                              }}
                            >
                              <label className="block text-sm font-medium">
                                Reconciliation notes
                                <textarea
                                  className={input}
                                  name="notes"
                                  rows={3}
                                  defaultValue={reconciliation.notes || ""}
                                  placeholder="Document medication history, discrepancies and clinical decisions."
                                />
                              </label>
                              <button
                                type="submit"
                                className={secondary}
                                disabled={busy}
                              >
                                Save notes
                              </button>
                            </form>
                          ) : (
                            <p className="whitespace-pre-wrap text-sm text-slate-600">
                              {reconciliation.notes || "No reconciliation notes recorded."}
                            </p>
                          )}

                          <div className="space-y-2">
                            <h4 className="text-sm font-semibold">
                              Medication changes ({changes.length})
                            </h4>

                            {changes.length === 0 ? (
                              <p className="text-sm text-slate-500">
                                No medication changes recorded.
                              </p>
                            ) : (
                              changes.map(change => (
                                <form
                                  key={change.id}
                                  className="space-y-2 rounded-lg border p-3"
                                  onSubmit={event => {
                                    const form = event.currentTarget;
                                    const data = new FormData(form);

                                    save(
                                      event,
                                      () => updateMedicationChange(change.id, {
                                        medication_name: String(data.get("medication_name") || "").trim(),
                                        home_dose: String(data.get("home_dose") || ""),
                                        inpatient_dose: String(data.get("inpatient_dose") || ""),
                                        discharge_dose: String(data.get("discharge_dose") || ""),
                                        action: String(data.get("action") || "CONTINUE") as MedicationChange["action"],
                                        reason: String(data.get("reason") || ""),
                                      }),
                                      "Medication change updated.",
                                      () => {}
                                    );
                                  }}
                                >
                                  <div className="grid gap-2 sm:grid-cols-2">
                                    <label className="text-sm">
                                      Medication
                                      <input
                                        className={input}
                                        name="medication_name"
                                        defaultValue={change.medication_name}
                                        required
                                        disabled={!pending || !editable || !can("clinical_discharge", "update")}
                                      />
                                    </label>
                                    <label className="text-sm">
                                      Decision
                                      <select
                                        className={input}
                                        name="action"
                                        defaultValue={change.action}
                                        disabled={!pending || !editable || !can("clinical_discharge", "update")}
                                      >
                                        <option value="CONTINUE">Continue</option>
                                        <option value="STOP">Stop</option>
                                        <option value="CHANGE_DOSE">Change dose</option>
                                        <option value="NEW">New medication</option>
                                      </select>
                                    </label>
                                    <label className="text-sm">
                                      Home dose
                                      <input
                                        className={input}
                                        name="home_dose"
                                        defaultValue={change.home_dose || ""}
                                        disabled={!pending || !editable || !can("clinical_discharge", "update")}
                                      />
                                    </label>
                                    <label className="text-sm">
                                      Inpatient dose
                                      <input
                                        className={input}
                                        name="inpatient_dose"
                                        defaultValue={change.inpatient_dose || ""}
                                        disabled={!pending || !editable || !can("clinical_discharge", "update")}
                                      />
                                    </label>
                                    <label className="text-sm">
                                      Discharge dose
                                      <input
                                        className={input}
                                        name="discharge_dose"
                                        defaultValue={change.discharge_dose || ""}
                                        disabled={!pending || !editable || !can("clinical_discharge", "update")}
                                      />
                                    </label>
                                    <label className="text-sm">
                                      Reason
                                      <input
                                        className={input}
                                        name="reason"
                                        defaultValue={change.reason || ""}
                                        disabled={!pending || !editable || !can("clinical_discharge", "update")}
                                      />
                                    </label>
                                  </div>
                                  {pending && editable && can("clinical_discharge", "update") && (
                                    <button
                                      type="submit"
                                      className={secondary}
                                      disabled={busy}
                                    >
                                      Save medication change
                                    </button>
                                  )}
                                </form>
                              ))
                            )}
                          </div>

                          {pending && editable && can("clinical_discharge", "create") && (
                            <form
                              className="space-y-2 rounded-lg border-t pt-3"
                              onSubmit={event => {
                                const form = event.currentTarget;
                                const data = new FormData(form);
                                const medicationName = String(
                                  data.get("medication_name") || ""
                                ).trim();

                                if (!medicationName) {
                                  event.preventDefault();
                                  return;
                                }

                                save(
                                  event,
                                  () => createMedicationChange({
                                    reconciliation: reconciliation.id,
                                    medication_name: medicationName,
                                    home_dose: String(data.get("home_dose") || ""),
                                    inpatient_dose: String(data.get("inpatient_dose") || ""),
                                    discharge_dose: String(data.get("discharge_dose") || ""),
                                    action: String(data.get("action") || "CONTINUE") as MedicationChange["action"],
                                    reason: String(data.get("reason") || ""),
                                  }),
                                  "Medication change recorded.",
                                  () => form.reset()
                                );
                              }}
                            >
                              <h4 className="text-sm font-semibold">Add medication change</h4>
                              <div className="grid gap-2 sm:grid-cols-2">
                                <label className="text-sm">
                                  Medication name
                                  <input
                                    className={input}
                                    name="medication_name"
                                    required
                                  />
                                </label>
                                <label className="text-sm">
                                  Decision
                                  <select className={input} name="action" defaultValue="CONTINUE">
                                    <option value="CONTINUE">Continue</option>
                                    <option value="STOP">Stop</option>
                                    <option value="CHANGE_DOSE">Change dose</option>
                                    <option value="NEW">New medication</option>
                                  </select>
                                </label>
                                <label className="text-sm">
                                  Home dose
                                  <input className={input} name="home_dose" />
                                </label>
                                <label className="text-sm">
                                  Inpatient dose
                                  <input className={input} name="inpatient_dose" />
                                </label>
                                <label className="text-sm">
                                  Discharge dose
                                  <input className={input} name="discharge_dose" />
                                </label>
                                <label className="text-sm">
                                  Reason
                                  <input className={input} name="reason" />
                                </label>
                              </div>
                              <button
                                type="submit"
                                className={button}
                                disabled={busy}
                              >
                                Add medication change
                              </button>
                            </form>
                          )}

                          {can("clinical_discharge", "update") && editable && (
                            <div className="flex flex-wrap gap-2 border-t pt-3">
                              {pending && (
                                <button
                                  type="button"
                                  className={button}
                                  disabled={busy}
                                  onClick={async () => {
                                    setBusy(true);
                                    setError("");
                                    setNotice("");
                                    try {
                                      await completeMedicationReconciliation(reconciliation.id);
                                      setNotice("Medication reconciliation completed.");
                                      await load();
                                    } catch (e) {
                                      setError(errorText(e));
                                    } finally {
                                      setBusy(false);
                                    }
                                  }}
                                >
                                  Mark reconciliation complete
                                </button>
                              )}

                              {reconciliation.status === "COMPLETED" && (
                                <button
                                  type="button"
                                  className={button}
                                  disabled={busy}
                                  onClick={async () => {
                                    setBusy(true);
                                    setError("");
                                    setNotice("");
                                    try {
                                      await approveMedicationReconciliation(reconciliation.id);
                                      setNotice("Medication reconciliation approved.");
                                      await load();
                                    } catch (e) {
                                      setError(errorText(e));
                                    } finally {
                                      setBusy(false);
                                    }
                                  }}
                                >
                                  Approve reconciliation
                                </button>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <p className="text-xs text-slate-500">
              Final discharge remains subject to plan readiness, completed required
              checklist items, resolved barriers and approved medication reconciliation.
            </p>
          </section>
        )}
        {tab === "meals" &&
          (can("clinical_kitchen", "view") || can("clinical_nursing", "view")) && (
          <section className="space-y-4">
            <div className="rounded-xl border bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">Kitchen & Meal Management</h2>
                  <p className="text-sm text-slate-600">
                    Track meal preparation, delivery to the ward and confirmation by nursing staff.
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium">
                  {mealTickets.length} meal ticket(s)
                </span>
              </div>
            </div>

            {can("clinical_kitchen", "create") && (
              <form
                onSubmit={createProduction}
                className="rounded-xl border bg-white p-4 space-y-3"
              >
                <h3 className="font-semibold">Create kitchen production</h3>
                <p className="text-sm text-slate-600">
                  Create a meal production batch for your assigned facility.
                  Generate tickets after saving.
                </p>
                {!facilityId && (
                  <p className="text-sm text-red-700">
                    Your account has no assigned facility. Ask an administrator to assign one.
                  </p>
                )}
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="text-sm">
                    Meal date
                    <input
                      className={input}
                      type="date"
                      value={productionDate}
                      onChange={e => setProductionDate(e.target.value)}
                      required
                    />
                  </label>
                  <label className="text-sm">
                    Meal
                    <select
                      className={input}
                      value={productionMeal}
                      onChange={e => setProductionMeal(e.target.value)}
                    >
                      <option>Breakfast</option>
                      <option>Lunch</option>
                      <option>Dinner</option>
                      <option>Snack</option>
                    </select>
                  </label>
                  <div className="flex items-end">
                    <button
                      className={button}
                      type="submit"
                      disabled={busy || !facilityId}
                    >
                      {busy ? "Saving..." : "Create production"}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {can("clinical_kitchen", "view") && (
              <div className="rounded-xl border bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">Production batches</h3>
                  <span className="text-sm text-slate-500">
                    {productions.length} batch(es)
                  </span>
                </div>
                {productions.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No kitchen production batches found.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {productions.map(production => (
                      <div
                        key={production.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
                      >
                        <div>
                          <p className="font-medium">
                            {production.meal_date} â€” {production.meal_time}
                          </p>
                          <p className="text-xs text-slate-500">
                            Production #{production.id}
                          </p>
                        </div>
                        {can("clinical_kitchen", "create") && (
                          <button
                            type="button"
                            className={button}
                            disabled={productionActionId !== null}
                            onClick={() => void generateProductionTickets(production)}
                          >
                            {productionActionId === production.id
                              ? "Generating..."
                              : "Generate Tickets"}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {mealTickets.length === 0 ? (
              <div className="rounded-xl border bg-white p-6 text-sm text-slate-600">
                No meal tickets are currently available for this facility.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border bg-white">
                <table className="w-full min-w-[950px] text-left text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      {["Patient", "Patient number", "Meal date", "Meal", "Diet", "Ward", "Room", "Bed", "Status", "Actions"].map(label => (
                        <th key={label} className="p-3 font-semibold">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {mealTickets.map(ticket => {
                      const status = String(ticket.status || "").toUpperCase();
                      const actionAvailable =
                        (status === "PENDING" && can("clinical_kitchen", "update")) ||
                        (status === "PREPARED" && can("clinical_kitchen", "update")) ||
                        (status === "DELIVERED" && can("clinical_nursing", "update"));

                      return (
                        <tr key={ticket.id} className="border-t">
                          <td className="p-3 font-medium">{ticket.patient_name || "Patient"}</td>
                          <td className="p-3">{ticket.patient_number || "?"}</td>
                          <td className="p-3">{ticket.meal_date || "?"}</td>
                          <td className="p-3">{ticket.meal_time || "?"}</td>
                          <td className="p-3">{ticket.diet_name || "?"}</td>
                          <td className="p-3">{ticket.ward_name || "?"}</td>
                          <td className="p-3">{ticket.room_number || "?"}</td>
                          <td className="p-3">{ticket.bed_number || "?"}</td>
                          <td className="p-3">
                            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold">
                              {status.replaceAll("_", " ")}
                            </span>
                          </td>
                          <td className="p-3">
                            {status === "PENDING" && can("clinical_kitchen", "update") && (
                              <button
                                type="button"
                                className={button}
                                disabled={mealTicketActionId !== null}
                                onClick={() => void handleMealTicketAction(ticket, "prepare")}
                              >
                                {mealTicketActionId === ticket.id ? "Processing..." : "Prepare"}
                              </button>
                            )}
                            {status === "PREPARED" && can("clinical_kitchen", "update") && (
                              <button
                                type="button"
                                className={button}
                                disabled={mealTicketActionId !== null}
                                onClick={() => void handleMealTicketAction(ticket, "deliver")}
                              >
                                {mealTicketActionId === ticket.id ? "Processing..." : "Deliver"}
                              </button>
                            )}
                            {status === "DELIVERED" && can("clinical_nursing", "update") && (
                              <button
                                type="button"
                                className={button}
                                disabled={mealTicketActionId !== null}
                                onClick={() => void handleMealTicketAction(ticket, "serve")}
                              >
                                {mealTicketActionId === ticket.id ? "Processing..." : "Serve"}
                              </button>
                            )}
                            {!actionAvailable && (
                              <span className="text-xs text-slate-500">
                                {["SERVED"].includes(status) ? "Completed" : "No action available"}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === "dashboard" && can("clinical_wards", "view") && can("clinical_beds", "view") && (
          <section className="space-y-4">
            {occupancy?.summary ? <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  ["Total beds", occupancy.summary.total_beds],
                  ["Occupied", occupancy.summary.occupied],
                  ["Available", occupancy.summary.available],
                  ["Occupancy", `${occupancy.summary.occupancy}%`],
                ].map(([label, value]) => <div key={String(label)} className="rounded-xl border bg-white p-4">
                  <p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p>
                </div>)}
              </div>
              <div className="overflow-x-auto rounded-xl border bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50"><tr>{["Ward","Rooms","Beds","Occupied","Available","Occupancy"].map(x => <th className="p-3" key={x}>{x}</th>)}</tr></thead>
                  <tbody>{(occupancy.wards ?? []).map((w: any) => <tr className="border-t" key={w.id}>
                    <td className="p-3 font-medium">{w.name}</td><td className="p-3">{w.rooms}</td><td className="p-3">{w.beds}</td><td className="p-3">{w.occupied}</td><td className="p-3">{w.available}</td><td className="p-3">{w.occupancy}%</td>
                  </tr>)}</tbody>
                </table>
              </div>
            </> : <p className="rounded-lg border bg-white p-4 text-sm">Occupancy information is not currently available.</p>}
          </section>
        )}

        {tab === "wards" && (
          <section className="space-y-4">
            {(can("clinical_wards", "create") || (wardId !== null && can("clinical_wards", "update"))) && <form className="rounded-xl border bg-white p-5 space-y-4" onSubmit={e => save(e, () => wardId !== null ? updateWard(wardId, {name:wardName.trim(),ward_type:wardType,capacity:Number(wardCapacity),floor:wardFloor,description:wardDescription,is_active:wardActive}) : createWard({name:wardName.trim(),ward_type:wardType,capacity:Number(wardCapacity),floor:wardFloor,description:wardDescription,is_active:wardActive}), "Ward saved.", resetWard)}>
              <h2 className="font-semibold">{wardId !== null ? "Edit ward" : "Register ward"}</h2>
              <div className="grid gap-3 md:grid-cols-3">
                <label className="text-sm">Ward name<input className={input} value={wardName} onChange={e=>setWardName(e.target.value)} required /></label>
                <label className="text-sm">Ward type<select className={input} value={wardType} onChange={e=>setWardType(e.target.value)}>{wardOptions.map(x=><option key={x}>{x}</option>)}</select></label>
                <label className="text-sm">Capacity<input className={input} type="number" min="0" value={wardCapacity} onChange={e=>setWardCapacity(e.target.value)} /></label>
                <label className="text-sm">Floor<input className={input} value={wardFloor} onChange={e=>setWardFloor(e.target.value)} /></label>
                <label className="text-sm">Description<input className={input} value={wardDescription} onChange={e=>setWardDescription(e.target.value)} /></label>
                <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" checked={wardActive} onChange={e=>setWardActive(e.target.checked)} />Active</label>
              </div>
              <button className={button} disabled={busy}>{busy ? "Saving..." : wardId !== null ? "Update ward" : "Create ward"}</button>
              {wardId !== null && <button type="button" className={secondary + " ml-2"} onClick={resetWard}>Cancel</button>}
              <p className="text-xs text-slate-500">Facility ownership is assigned by the backend from your account.</p>
            </form>}
            <div className="overflow-x-auto rounded-xl border bg-white"><table className="w-full text-left text-sm">
              <thead className="bg-slate-50"><tr>{["Ward","Type","Capacity","Floor","Status",""].map(x=><th className="p-3" key={x}>{x}</th>)}</tr></thead>
              <tbody>{wards.map(w=><tr className="border-t" key={w.id}><td className="p-3 font-medium">{w.name}</td><td className="p-3">{w.ward_type}</td><td className="p-3">{w.capacity}</td><td className="p-3">{w.floor || "â€”"}</td><td className="p-3">{w.is_active?"Active":"Inactive"}</td><td className="p-3">{can("clinical_wards","update") && <button className="text-blue-700" onClick={()=>{setWardId(w.id);setWardName(w.name);setWardType(w.ward_type);setWardCapacity(String(w.capacity));setWardFloor(w.floor||"");setWardDescription(w.description||"");setWardActive(w.is_active);}}>Edit</button>}</td></tr>)}</tbody>
            </table></div>
          </section>
        )}

        {tab === "rooms" && (
          <section className="space-y-4">
            {(can("clinical_wards","create") || (roomId !== null && can("clinical_wards","update"))) && <form className="rounded-xl border bg-white p-5 space-y-4" onSubmit={e=>save(e,()=>roomId!==null?updateRoom(roomId,{ward:Number(roomWard),room_number:roomNumber,room_type:roomType,capacity:Number(roomCapacity),is_active:roomActive}):createRoom({ward:Number(roomWard),room_number:roomNumber,room_type:roomType,capacity:Number(roomCapacity),is_active:roomActive}),"Room saved.",resetRoom)}>
              <h2 className="font-semibold">{roomId!==null?"Edit room":"Register room"}</h2>
              <div className="grid gap-3 md:grid-cols-3">
                <label className="text-sm">Ward<select className={input} value={roomWard} onChange={e=>setRoomWard(e.target.value)} required><option value="">Select ward</option>{wards.filter(w=>w.is_active).map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
                <label className="text-sm">Room number<input className={input} value={roomNumber} onChange={e=>setRoomNumber(e.target.value)} required /></label>
                <label className="text-sm">Room type<input className={input} value={roomType} onChange={e=>setRoomType(e.target.value)} /></label>
                <label className="text-sm">Capacity<input className={input} type="number" min="1" value={roomCapacity} onChange={e=>setRoomCapacity(e.target.value)} /></label>
                <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" checked={roomActive} onChange={e=>setRoomActive(e.target.checked)} />Active</label>
              </div>
              <button className={button} disabled={busy || wards.length===0}>{roomId!==null?"Update room":"Create room"}</button>
              {roomId!==null && <button type="button" className={secondary+" ml-2"} onClick={resetRoom}>Cancel</button>}
            </form>}
            <div className="overflow-x-auto rounded-xl border bg-white"><table className="w-full text-left text-sm">
              <thead className="bg-slate-50"><tr>{["Ward","Room","Type","Capacity","Status",""].map(x=><th className="p-3" key={x}>{x}</th>)}</tr></thead>
              <tbody>{rooms.map(r=><tr className="border-t" key={r.id}><td className="p-3">{wardLabel(r.ward)}</td><td className="p-3 font-medium">{r.room_number}</td><td className="p-3">{r.room_type||"â€”"}</td><td className="p-3">{r.capacity}</td><td className="p-3">{r.is_active?"Active":"Inactive"}</td><td className="p-3">{can("clinical_wards","update") && <button className="text-blue-700" onClick={()=>{setRoomId(r.id);setRoomWard(String(r.ward));setRoomNumber(r.room_number);setRoomType(r.room_type||"");setRoomCapacity(String(r.capacity));setRoomActive(r.is_active);}}>Edit</button>}</td></tr>)}</tbody>
            </table></div>
          </section>
        )}

        {tab === "beds" && (
          <section className="space-y-4">
            {(can("clinical_beds","create") || (bedId!==null && can("clinical_beds","update"))) && <form className="rounded-xl border bg-white p-5 space-y-4" onSubmit={e=>save(e,()=>bedId!==null?updateBed(bedId,{room:Number(bedRoom),bed_number:bedNumber,bed_type:bedType,status:bedStatus,oxygen_available:oxygen,ventilator_available:ventilator,monitor_available:monitor,notes:bedNotes}):createBed({room:Number(bedRoom),bed_number:bedNumber,bed_type:bedType,status:bedStatus,oxygen_available:oxygen,ventilator_available:ventilator,monitor_available:monitor,notes:bedNotes}),"Bed saved.",resetBed)}>
              <h2 className="font-semibold">{bedId!==null?"Edit bed":"Register bed"}</h2>
              <div className="grid gap-3 md:grid-cols-3">
                <label className="text-sm">Room<select className={input} value={bedRoom} onChange={e=>setBedRoom(e.target.value)} required><option value="">Select room</option>{rooms.filter(r=>r.is_active).map(r=><option key={r.id} value={r.id}>{roomLabel(r.id)}</option>)}</select></label>
                <label className="text-sm">Bed number<input className={input} value={bedNumber} onChange={e=>setBedNumber(e.target.value)} required /></label>
                <label className="text-sm">Bed type<select className={input} value={bedType} onChange={e=>setBedType(e.target.value)}>{bedTypes.map(x=><option key={x}>{x}</option>)}</select></label>
                <label className="text-sm">Operational status<select className={input} value={bedStatus} disabled={bedStatus==="OCCUPIED"} onChange={e=>setBedStatus(e.target.value)}>{bedStatuses.map(x=><option key={x}>{x}</option>)}{bedStatus==="OCCUPIED"&&<option>OCCUPIED</option>}</select></label>
                <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" checked={oxygen} onChange={e=>setOxygen(e.target.checked)} />Oxygen available</label>
                <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" checked={ventilator} onChange={e=>setVentilator(e.target.checked)} />Ventilator available</label>
                <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" checked={monitor} onChange={e=>setMonitor(e.target.checked)} />Patient monitor available</label>
                <label className="text-sm">Notes<input className={input} value={bedNotes} onChange={e=>setBedNotes(e.target.value)} /></label>
              </div>
              <button className={button} disabled={busy || rooms.length===0}>{bedId!==null?"Update bed":"Create bed"}</button>
              {bedId!==null && <button type="button" className={secondary+" ml-2"} onClick={resetBed}>Cancel</button>}
              <p className="text-xs text-slate-500">Patient occupancy is controlled by admission and transfer workflows, not by bed configuration.</p>
            </form>}
            <div className="overflow-x-auto rounded-xl border bg-white"><table className="w-full text-left text-sm">
              <thead className="bg-slate-50"><tr>{["Ward / Room","Bed","Type","Status","Oxygen","Ventilator","Monitor",""].map(x=><th className="p-3" key={x}>{x}</th>)}</tr></thead>
              <tbody>{beds.map(b=><tr className="border-t" key={b.id}><td className="p-3">{roomLabel(b.room)}</td><td className="p-3 font-medium">{b.bed_number}</td><td className="p-3">{b.bed_type}</td><td className="p-3">{b.status}</td><td className="p-3">{b.oxygen_available?"Yes":"No"}</td><td className="p-3">{b.ventilator_available?"Yes":"No"}</td><td className="p-3">{b.monitor_available?"Yes":"No"}</td><td className="p-3">{can("clinical_beds","update") && <button className="text-blue-700" onClick={()=>{setBedId(b.id);setBedRoom(String(b.room));setBedNumber(b.bed_number);setBedType(b.bed_type);setBedStatus(b.status);setOxygen(b.oxygen_available);setVentilator(b.ventilator_available);setMonitor(b.monitor_available);setBedNotes(b.notes||"");}}>Edit</button>}</td></tr>)}</tbody>
            </table></div>
          </section>
        )}
      </>}
    </main>
  );
}
