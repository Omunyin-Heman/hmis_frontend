"use client";

import { useCallback, useEffect, useState } from "react";
import {
  allocateAdmissionBed,
  confirmAdmissionPlacement,
  confirmBedTransfer,
  createAdmissionRequest,
  dischargePatient,
  getAdmissionBedHistory,
  getAdmissions,
  getAvailableBeds,
  getCurrentUser,
  getRooms,

  getWards,
  reviewAdmission,
  transferPatientBed,
} from "@/app/lib/api";
import { fetchWithAuth } from "@/app/lib/api";

interface Props {
  patientId?: number;
  encounterId: number;
  encounterStatus?: string | null;
  encounterEndTime?: string | null;
}

interface Diagnosis {
  id: number;
  code?: string;
  name?: string;
  is_primary?: boolean;
}

interface Ward {
  id: number;
  name: string;
}

interface Room {
  id: number;
  ward: number;
  room_number: string;
  ward_name?: string;
}

interface Bed {
  id: number;
  room: number;
  bed_number: string;
  bed_type?: string;
  status: string;
  is_occupied: boolean;
  ward?: string;
  room_number?: string;
}

interface Admission {
  id: number;
  encounter: number;
  status: string;
  admission_type?: string;
  clinical_indication?: string;
  admission_diagnosis?: number;
  patient_name?: string;
  ward_name?: string;
  room_number?: string;
  room?: number | null;
  is_active?: boolean;
}

interface BedHistory {
  id: number;
  bed_number?: string;
  room?: string;
  ward?: string;
  assigned_at?: string;
  placed_at?: string | null;
  released_at?: string | null;
  assigned_by_name?: string;
  placed_by_name?: string;
  is_active?: boolean;
  transfer_reason?: string;
}

interface Grant {
  module: string;
  action: string;
}

function asList<T>(value: any): T[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.results)) return value.results;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.data?.results)) return value.data.results;
  return [];
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "The operation could not be completed.";
}

function hasGrant(
  grants: Grant[],
  module: string,
  action: string,
  isSuperuser: boolean
): boolean {
  return isSuperuser || grants.some(
    (grant) => grant.module === module && grant.action === action
  );
}

export default function AdmissionWorkspace({
  patientId,
  encounterId,
  encounterStatus,
  encounterEndTime,
}: Props) {
  void patientId;

  const endedStatuses = ["ADMITTED", "DISCHARGED", "COMPLETED", "CLOSED"];
  const encounterEnded = Boolean(encounterEndTime) || endedStatuses.includes(String(encounterStatus ?? "").toUpperCase());

  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [admission, setAdmission] = useState<Admission | null>(null);
  const [history, setHistory] = useState<BedHistory[]>([]);
  const [grants, setGrants] = useState<Grant[]>([]);
  const [isSuperuser, setIsSuperuser] = useState(false);
  const [role, setRole] = useState("");

  const [admissionType, setAdmissionType] = useState<
    "EMERGENCY" | "ELECTIVE" | "TRANSFER" | "OBSERVATION"
  >("EMERGENCY");
  const [indication, setIndication] = useState("");
  const [diagnosisId, setDiagnosisId] = useState("");
  const [nursingInstructions, setNursingInstructions] = useState("");
  const [precautions, setPrecautions] = useState("");
  const [notes, setNotes] = useState("");

  const [selectedWard, setSelectedWard] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("");
  const [selectedBed, setSelectedBed] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [transferReason, setTransferReason] = useState("");
  const [transferAssignmentId, setTransferAssignmentId] = useState("");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const canView = hasGrant(grants, "clinical_admissions", "view", isSuperuser);
  const canCreate = hasGrant(grants, "clinical_admissions", "create", isSuperuser)
    && (role === "doctor" || isSuperuser);
  const canReview = hasGrant(grants, "clinical_admissions", "review", isSuperuser);
  const canAllocate = hasGrant(grants, "clinical_admissions", "allocate_bed", isSuperuser);
  const canConfirm = hasGrant(grants, "clinical_admissions", "confirm_placement", isSuperuser);
  const canTransfer = hasGrant(grants, "clinical_beds", "transfer", isSuperuser);
  const canDischarge = hasGrant(grants, "clinical_admissions", "discharge", isSuperuser);

  const loadContext = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [userResponse, diagnosisResponse] = await Promise.all([
        getCurrentUser(),
        fetchWithAuth(`/clinical/diagnosis/?encounter=${encounterId}`),
      ]);

      const user = userResponse?.user
        ?? userResponse?.data?.user
        ?? userResponse?.data
        ?? userResponse;

      const superuser = user?.is_superuser === true;
      setIsSuperuser(superuser);
      setRole(String(user?.role ?? "").toLowerCase());

      const loadedGrants: Grant[] = asList<Grant>(
        user?.access_grants
      );
      setGrants(loadedGrants);

      setDiagnoses(asList<Diagnosis>(diagnosisResponse));

      const canViewWardConfig = hasGrant(
        loadedGrants,
        "clinical_wards",
        "view",
        superuser
      );

      if (canViewWardConfig) {
        const [wardResult, roomResult] = await Promise.allSettled([
          getWards(),
          getRooms(),
        ]);

        setWards(
          wardResult.status === "fulfilled"
            ? asList<Ward>(wardResult.value)
            : []
        );
        setRooms(
          roomResult.status === "fulfilled"
            ? asList<Room>(roomResult.value)
            : []
        );
      } else {
        setWards([]);
        setRooms([]);
      }

      const viewAllowed = hasGrant(
        loadedGrants,
        "clinical_admissions",
        "view",
        superuser
      );

      if (viewAllowed) {
        const admissionResponse = await getAdmissions();
        const allAdmissions = asList<Admission>(admissionResponse);
        setAdmissions(allAdmissions);
        const current = allAdmissions.find(
          (item) => Number(item.encounter) === Number(encounterId)
        ) ?? null;
        setAdmission(current);
      } else {
        setAdmissions([]);
        setAdmission(null);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [encounterId]);

  const loadHistory = useCallback(async (admissionId: number) => {
    try {
      const response = await getAdmissionBedHistory(admissionId);
      setHistory(asList<BedHistory>(response));
    } catch (err) {
      setHistory([]);
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void loadContext();
  }, [loadContext]);

  useEffect(() => {
    async function loadBeds() {
      if (!selectedWard) {
        setBeds([]);
        return;
      }
      try {
        const response = await getAvailableBeds(
          Number(selectedWard),
          selectedRoom ? Number(selectedRoom) : undefined
        );
        setBeds(asList<Bed>(response));
      } catch (err) {
        setBeds([]);
        setError(errorMessage(err));
      }
    }
    void loadBeds();
  }, [selectedWard, selectedRoom]);

  useEffect(() => {
    if (admission && canView) void loadHistory(admission.id);
  }, [admission, canView, loadHistory]);

  const runAction = async (
    action: () => Promise<any>,
    successMessage: string
  ) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await action();
      setMessage(successMessage);
      if (canView) await loadContext();
      return result;
    } catch (err) {
      setError(errorMessage(err));
      return null;
    } finally {
      setBusy(false);
    }
  };

  const submitRequest = async () => {
    if (encounterEnded) {
      setError("This encounter has ended. New admission requests cannot be submitted.");
      return;
    }

    if (!indication.trim() || !diagnosisId) {
      setError("Enter the clinical indication and select an encounter diagnosis.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const result = await createAdmissionRequest({
        encounter: encounterId,
        admission_type: admissionType,
        clinical_indication: indication.trim(),
        admission_diagnosis: Number(diagnosisId),
        nursing_instructions: nursingInstructions.trim(),
        precautions: precautions.trim(),
        notes: notes.trim(),
      });

      const created = result?.admission ?? result?.data?.admission ?? result;
      if (created && typeof created.id === "number") {
        setAdmission(created as Admission);
      }

      setMessage("Admission request submitted. Bed allocation is pending.");
      if (canView) await loadContext();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const submitReview = async (decision: "APPROVE" | "REJECT") => {
    if (!admission) return;
    if (decision === "REJECT" && !reviewNotes.trim()) {
      setError("A reason is required when rejecting an admission request.");
      return;
    }
    await runAction(
      () => reviewAdmission(admission.id, {
        decision,
        review_notes: reviewNotes.trim(),
      }),
      decision === "APPROVE" ? "Admission request approved." : "Admission request rejected."
    );
  };

  const allocate = async () => {
    if (!admission || !selectedBed) {
      setError("Select an available bed.");
      return;
    }
    await runAction(
      () => allocateAdmissionBed(admission.id, Number(selectedBed)),
      "Bed reserved. The receiving ward must confirm physical placement."
    );
  };

  const confirmPlacement = async () => {
    if (!admission) return;
    await runAction(
      () => confirmAdmissionPlacement(admission.id),
      "Patient placement confirmed."
    );
  };

  const transfer = async () => {
    if (!admission || !selectedBed) {
      setError("Select a destination bed.");
      return;
    }
    await runAction(
      () => transferPatientBed(
        admission.id,
        Number(selectedBed),
        transferReason.trim()
      ),
      "Destination bed reserved. The receiving ward must confirm the transfer."
    );
  };

  const confirmTransfer = async () => {
    if (!admission || !transferAssignmentId) {
      setError("Select the pending destination assignment from bed history.");
      return;
    }
    await runAction(
      () => confirmBedTransfer(admission.id, Number(transferAssignmentId)),
      "Bed transfer confirmed. The previous bed has been released."
    );
  };

  const discharge = async () => {
    if (!admission) return;
    const confirmed = window.confirm(
      "Confirm discharge? This will close the encounter and release the current bed."
    );
    if (!confirmed) return;

    await runAction(
      () => dischargePatient(encounterId),
      "Patient discharged and bed released."
    );
  };

  if (loading) {
    return <div className="p-4 text-sm text-gray-500">Loading admission workspace...</div>;
  }

  const availableRooms = rooms.filter(
    (room) => !selectedWard || Number(room.ward) === Number(selectedWard)
  );

  return (
    <section className="space-y-5 rounded-lg border border-gray-200 bg-white p-4">
      <header>
        <h2 className="text-lg font-semibold text-gray-900">Inpatient admission</h2>
        <p className="text-sm text-gray-600">
          Admission authorization, bed allocation and physical placement are separate steps.
        </p>
      </header>

      {message && (
        <div role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-800">
          {message}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!admission && encounterEnded && (
        <p role="status" className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          This encounter has ended. New admission requests cannot be submitted.
        </p>
      )}

      {!admission && canCreate && !encounterEnded && (
        <div className="space-y-3 rounded-md border p-4">
          <h3 className="font-semibold">Submit admission request</h3>
          <p className="text-sm text-gray-600">
            The requesting clinician does not select a ward, room or bed.
          </p>

          <label className="block text-sm font-medium">
            Admission type
            <select
              className="mt-1 w-full rounded border p-2"
              value={admissionType}
              onChange={(event) => setAdmissionType(event.target.value as typeof admissionType)}
            >
              <option value="EMERGENCY">Emergency</option>
              <option value="ELECTIVE">Elective</option>
              <option value="TRANSFER">Transfer</option>
              <option value="OBSERVATION">Observation</option>
            </select>
          </label>

          <label className="block text-sm font-medium">
            Clinical indication
            <textarea
              className="mt-1 w-full rounded border p-2"
              rows={3}
              value={indication}
              onChange={(event) => setIndication(event.target.value)}
              placeholder="Document why inpatient admission is required"
            />
          </label>

          <label className="block text-sm font-medium">
            Encounter diagnosis
            <select
              className="mt-1 w-full rounded border p-2"
              value={diagnosisId}
              onChange={(event) => setDiagnosisId(event.target.value)}
            >
              <option value="">Select an existing encounter diagnosis</option>
              {diagnoses.map((diagnosis) => (
                <option key={diagnosis.id} value={diagnosis.id}>
                  {diagnosis.code ? `${diagnosis.code} — ` : ""}
                  {diagnosis.name ?? `Diagnosis ${diagnosis.id}`}
                  {diagnosis.is_primary ? " (Primary)" : ""}
                </option>
              ))}
            </select>
            {diagnoses.length === 0 && (
              <span className="mt-1 block text-xs text-amber-700">
                No encounter diagnoses found. Add a diagnosis in the clinical diagnosis panel first.
              </span>
            )}
          </label>

          <label className="block text-sm font-medium">
            Nursing instructions
            <textarea
              className="mt-1 w-full rounded border p-2"
              rows={2}
              value={nursingInstructions}
              onChange={(event) => setNursingInstructions(event.target.value)}
            />
          </label>

          <label className="block text-sm font-medium">
            Precautions
            <textarea
              className="mt-1 w-full rounded border p-2"
              rows={2}
              value={precautions}
              onChange={(event) => setPrecautions(event.target.value)}
            />
          </label>

          <label className="block text-sm font-medium">
            Additional notes
            <textarea
              className="mt-1 w-full rounded border p-2"
              rows={2}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </label>

          <button
            type="button"
            disabled={busy || diagnoses.length === 0}
            onClick={submitRequest}
            className="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? "Submitting..." : "Submit admission request"}
          </button>
        </div>
      )}

      {!admission && !canCreate && !encounterEnded && (
        <p className="rounded-md bg-gray-50 p-3 text-sm text-gray-600">
          No admission request is currently displayed. Your account does not have permission to submit one.
        </p>
      )}

      {admission && (
        <div className="space-y-4">
          <div className="rounded-md border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">Admission request #{admission.id}</h3>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
                {admission.status}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-600">
              {admission.clinical_indication || "Clinical indication recorded on request."}
            </p>
            {admission.ward_name && (
              <p className="mt-2 text-sm">
                Current ward: {admission.ward_name}
                {admission.room_number ? ` Ã‚Â· Room ${admission.room_number}` : ""}
              </p>
            )}
          </div>

          {admission.status === "REQUESTED" && canReview && (
            <div className="space-y-3 rounded-md border p-4">
              <h3 className="font-semibold">Review admission request</h3>
              <textarea
                className="w-full rounded border p-2"
                rows={2}
                value={reviewNotes}
                onChange={(event) => setReviewNotes(event.target.value)}
                placeholder="Review notes; required when rejecting"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => submitReview("APPROVE")}
                  className="rounded bg-green-700 px-4 py-2 text-sm text-white disabled:opacity-50"
                >
                  Approve request
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => submitReview("REJECT")}
                  className="rounded bg-red-700 px-4 py-2 text-sm text-white disabled:opacity-50"
                >
                  Reject request
                </button>
              </div>
            </div>
          )}

          {admission.status === "APPROVED" && canAllocate && (
            <div className="space-y-3 rounded-md border p-4">
              <h3 className="font-semibold">Allocate a bed</h3>
              <p className="text-sm text-gray-600">
                Select the receiving ward, then room, then an available bed.
                Allocation reserves the bed but does not mark the patient as physically placed.
              </p>

              <label className="block text-sm">
                Ward
                <select
                  className="mt-1 w-full rounded border p-2"
                  value={selectedWard}
                  onChange={(event) => {
                    setSelectedWard(event.target.value);
                    setSelectedRoom("");
                    setSelectedBed("");
                  }}
                >
                  <option value="">Select ward</option>
                  {wards.map((ward) => (
                    <option key={ward.id} value={ward.id}>{ward.name}</option>
                  ))}
                </select>
              </label>

              <label className="block text-sm">
                Room
                <select
                  className="mt-1 w-full rounded border p-2"
                  value={selectedRoom}
                  disabled={!selectedWard}
                  onChange={(event) => {
                    setSelectedRoom(event.target.value);
                    setSelectedBed("");
                  }}
                >
                  <option value="">All rooms in selected ward</option>
                  {availableRooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.room_number}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm">
                Available bed
                <select
                  className="mt-1 w-full rounded border p-2"
                  value={selectedBed}
                  onChange={(event) => setSelectedBed(event.target.value)}
                >
                  <option value="">Select available bed</option>
                  {beds.map((bed) => (
                    <option key={bed.id} value={bed.id}>
                      {bed.bed_number} Ã‚Â· {bed.room_number ?? "Room"} Ã‚Â· {bed.status}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                disabled={busy || !selectedBed}
                onClick={allocate}
                className="rounded bg-blue-700 px-4 py-2 text-sm text-white disabled:opacity-50"
              >
                Reserve selected bed
              </button>
            </div>
          )}

          {admission.status === "ALLOCATED" && canConfirm && (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
              <h3 className="font-semibold">Confirm receiving-ward placement</h3>
              <p className="my-2 text-sm text-gray-700">
                Confirm only after the patient has physically arrived and the receiving ward has accepted placement.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={confirmPlacement}
                className="rounded bg-green-700 px-4 py-2 text-sm text-white disabled:opacity-50"
              >
                Confirm patient placement
              </button>
            </div>
          )}

          {admission.status === "PLACED" && (
            <>
              {canTransfer && (
                <div className="space-y-3 rounded-md border p-4">
                  <h3 className="font-semibold">Transfer to another bed</h3>
                  <p className="text-sm text-gray-600">
                    The current bed remains occupied until the receiving ward confirms the destination placement.
                  </p>
                  <label className="block text-sm">
                    Destination ward
                    <select
                      className="mt-1 w-full rounded border p-2"
                      value={selectedWard}
                      onChange={(event) => {
                        setSelectedWard(event.target.value);
                        setSelectedRoom("");
                        setSelectedBed("");
                      }}
                    >
                      <option value="">Select ward</option>
                      {wards.map((ward) => (
                        <option key={ward.id} value={ward.id}>{ward.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm">
                    Destination room
                    <select
                      className="mt-1 w-full rounded border p-2"
                      value={selectedRoom}
                      disabled={!selectedWard}
                      onChange={(event) => {
                        setSelectedRoom(event.target.value);
                        setSelectedBed("");
                      }}
                    >
                      <option value="">All rooms in ward</option>
                      {availableRooms.map((room) => (
                        <option key={room.id} value={room.id}>{room.room_number}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm">
                    Destination bed
                    <select
                      className="mt-1 w-full rounded border p-2"
                      value={selectedBed}
                      onChange={(event) => setSelectedBed(event.target.value)}
                    >
                      <option value="">Select available bed</option>
                      {beds.map((bed) => (
                        <option key={bed.id} value={bed.id}>
                          {bed.bed_number} Ã‚Â· {bed.room_number ?? "Room"}
                        </option>
                      ))}
                    </select>
                  </label>
                  <textarea
                    className="w-full rounded border p-2"
                    rows={2}
                    value={transferReason}
                    onChange={(event) => setTransferReason(event.target.value)}
                    placeholder="Reason for transfer"
                  />
                  <button
                    type="button"
                    disabled={busy || !selectedBed || !transferReason.trim()}
                    onClick={transfer}
                    className="rounded bg-blue-700 px-4 py-2 text-sm text-white disabled:opacity-50"
                  >
                    Reserve transfer bed
                  </button>
                </div>
              )}

              {canConfirm && history.some((item) => item.is_active && !item.placed_at) && (
                <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
                  <h3 className="font-semibold">Pending transfer confirmation</h3>
                  <label className="mt-2 block text-sm">
                    Pending destination assignment
                    <select
                      className="mt-1 w-full rounded border p-2"
                      value={transferAssignmentId}
                      onChange={(event) => setTransferAssignmentId(event.target.value)}
                    >
                      <option value="">Select pending transfer</option>
                      {history.filter((item) => item.is_active && !item.placed_at).map((item) => (
                        <option key={item.id} value={item.id}>
                          Bed {item.bed_number ?? item.id} Ã‚Â· {item.room ?? ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    disabled={busy || !transferAssignmentId}
                    onClick={confirmTransfer}
                    className="mt-3 rounded bg-green-700 px-4 py-2 text-sm text-white disabled:opacity-50"
                  >
                    Confirm receiving-bed placement
                  </button>
                </div>
              )}

              {canDischarge && (
                <div className="rounded-md border border-red-200 p-4">
                  <h3 className="font-semibold">Discharge</h3>
                  <p className="my-2 text-sm text-gray-600">
                    Discharge closes the encounter and releases the active bed assignment.
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={discharge}
                    className="rounded bg-red-700 px-4 py-2 text-sm text-white disabled:opacity-50"
                  >
                    Discharge patient
                  </button>
                </div>
              )}
            </>
          )}

          {canView && (
            <div className="rounded-md border p-4">
              <h3 className="mb-3 font-semibold">Bed assignment history</h3>
              {history.length === 0 ? (
                <p className="text-sm text-gray-500">No bed assignments recorded.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="p-2">Ward</th>
                        <th className="p-2">Room</th>
                        <th className="p-2">Bed</th>
                        <th className="p-2">Allocated</th>
                        <th className="p-2">Placed</th>
                        <th className="p-2">Released</th>
                        <th className="p-2">Allocated by</th>
                        <th className="p-2">Received by</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((item) => (
                        <tr key={item.id} className="border-b">
                          <td className="p-2">{item.ward ?? "Ã¢â‚¬â€"}</td>
                          <td className="p-2">{item.room ?? "Ã¢â‚¬â€"}</td>
                          <td className="p-2">{item.bed_number ?? "Ã¢â‚¬â€"}</td>
                          <td className="p-2">
                            {item.assigned_at ? new Date(item.assigned_at).toLocaleString() : "Ã¢â‚¬â€"}
                          </td>
                          <td className="p-2">
                            {item.placed_at ? new Date(item.placed_at).toLocaleString() : "Pending"}
                          </td>
                          <td className="p-2">
                            {item.released_at ? new Date(item.released_at).toLocaleString() : "Ã¢â‚¬â€"}
                          </td>
                          <td className="p-2">{item.assigned_by_name ?? "Ã¢â‚¬â€"}</td>
                          <td className="p-2">{item.placed_by_name ?? "Ã¢â‚¬â€"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {admissions.length > 0 && !admission && (
        <p className="text-sm text-gray-600">
          Admission records exist, but none are currently associated with this encounter.
        </p>
      )}
    </section>
  );
}