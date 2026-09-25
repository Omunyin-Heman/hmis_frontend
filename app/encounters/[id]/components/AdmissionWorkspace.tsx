"use client";

import { useEffect, useState } from "react";

import {
  admitPatient,
  getWards,
  getAvailableBeds,
} from "@/app/lib/api";

interface AdmissionWorkspaceProps {
  patientId: number;
  encounterId: number;
}

interface Ward {
  id: number;
  name: string;
}

interface Bed {
  id: number;
  bed_number: string;
  bed_type: string;
  status: string;
  is_occupied: boolean;
  oxygen_available: boolean;
  ventilator_available: boolean;
  monitor_available: boolean;
  ward?: string;
  room_number?: string;
}

interface ApiListResponse<T> {
  results?: T[];
}

export default function AdmissionWorkspace({
  patientId,
  encounterId,
}: AdmissionWorkspaceProps) {
  const [wards, setWards] = useState<Ward[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);

  const [admission, setAdmission] = useState({
    admissionType: "Emergency",
    ward: "",
    bed: "",
    clinician: "",
    diagnosis: "",
    diet: "",
    nursingInstructions: "",
    precautions: "",
    notes: "",
  });

  const [loadingWards, setLoadingWards] = useState(false);
  const [loadingBeds, setLoadingBeds] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ==========================================================
  // LOAD WARDS
  // ==========================================================

  useEffect(() => {
    async function loadWards() {
      try {
        setLoadingWards(true);
        setError("");

        const data = (await getWards()) as
          | Ward[]
          | ApiListResponse<Ward>;

        if (Array.isArray(data)) {
          setWards(data);
        } else {
          setWards(data?.results ?? []);
        }
      } catch (err: unknown) {
        console.error("Failed to load wards:", err);
        setError("Failed to load wards.");
      } finally {
        setLoadingWards(false);
      }
    }

    loadWards();
  }, []);

  // ==========================================================
  // LOAD AVAILABLE BEDS
  // ==========================================================

  useEffect(() => {
    async function loadBeds() {
      if (!admission.ward) {
        setBeds([]);
        return;
      }

      try {
        setLoadingBeds(true);
        setError("");

        const selectedWard = wards.find(
          (ward) => ward.name === admission.ward
        );

        if (!selectedWard) {
          setBeds([]);
          return;
        }

        const data = (await getAvailableBeds(selectedWard.id)) as
          | Bed[]
          | ApiListResponse<Bed>;

        if (Array.isArray(data)) {
          setBeds(data);
        } else {
          setBeds(data?.results ?? []);
        }
      } catch (err: unknown) {
        console.error("Failed to load beds:", err);
        setError("Failed to load available beds.");
      } finally {
        setLoadingBeds(false);
      }
    }

    loadBeds();
  }, [admission.ward, wards]);

  // ==========================================================
  // UPDATE FORM
  // ==========================================================

  function update(
    field: keyof typeof admission,
    value: string
  ) {
    setAdmission((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  // ==========================================================
  // SUBMIT ADMISSION
  // ==========================================================

  async function saveAdmission() {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      // ------------------------------------------------------
      // VALIDATE ENCOUNTER
      // ------------------------------------------------------

      if (!encounterId) {
        setError("No encounter ID was provided.");
        return;
      }

      // ------------------------------------------------------
      // VALIDATE BED
      // ------------------------------------------------------

      if (!admission.bed) {
        setError("Please select a bed.");
        return;
      }

      // ------------------------------------------------------
      // CREATE ADMISSION
      // ------------------------------------------------------

      const admissionResult = await admitPatient({
        encounter: encounterId,
        bed: Number(admission.bed),
      });

      console.log(
        "Admission created:",
        admissionResult
      );

      // ------------------------------------------------------
      // SUCCESS
      // ------------------------------------------------------

      setMessage(
        "Patient admitted successfully."
      );

      // Clear selected bed after successful admission
      setAdmission((prev) => ({
        ...prev,
        bed: "",
      }));
    } catch (err: unknown) {
      console.error(
        "Admission failed:",
        err
      );

      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to admit patient.";

      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  }

  // ==========================================================
  // SELECTED BED
  // ==========================================================

  const selectedBed = beds.find(
    (bed) =>
      bed.id === Number(admission.bed)
  );

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="space-y-6">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div>
        <h2 className="text-2xl font-bold">
          Patient Admission
        </h2>

        <p className="text-gray-500">
          Admit this patient to an inpatient ward.
        </p>

        <p className="mt-2 text-xs text-gray-400">
          Encounter #{encounterId} · Patient #
          {patientId}
        </p>
      </div>

      {/* ======================================================
          STATUS MESSAGES
      ====================================================== */}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="whitespace-pre-wrap rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      {/* ======================================================
          ADMISSION DETAILS
      ====================================================== */}

      <div className="grid gap-5 md:grid-cols-2">

        {/* Admission Type */}

        <div>
          <label className="mb-2 block font-semibold">
            Admission Type
          </label>

          <select
            className="w-full rounded-lg border p-3"
            value={admission.admissionType}
            onChange={(e) =>
              update(
                "admissionType",
                e.target.value
              )
            }
          >
            <option value="Emergency">
              Emergency
            </option>

            <option value="Elective">
              Elective
            </option>

            <option value="Transfer">
              Transfer
            </option>

            <option value="Observation">
              Observation
            </option>
          </select>
        </div>

        {/* Clinician */}

        <div>
          <label className="mb-2 block font-semibold">
            Admitting Clinician
          </label>

          <input
            type="text"
            className="w-full rounded-lg border p-3"
            placeholder="Dr. John Doe"
            value={admission.clinician}
            onChange={(e) =>
              update(
                "clinician",
                e.target.value
              )
            }
          />
        </div>

      </div>

      {/* ======================================================
          WARD / BED
      ====================================================== */}

      <div className="grid gap-5 md:grid-cols-2">

        {/* Ward */}

        <div>
          <label className="mb-2 block font-semibold">
            Ward
          </label>

          <select
            className="w-full rounded-lg border p-3"
            value={admission.ward}
            onChange={(e) => {
              update(
                "ward",
                e.target.value
              );

              update(
                "bed",
                ""
              );
            }}
          >
            <option value="">
              {loadingWards
                ? "Loading wards..."
                : "Select Ward"}
            </option>

            {wards.map((ward) => (
              <option
                key={ward.id}
                value={ward.name}
              >
                {ward.name}
              </option>
            ))}
          </select>
        </div>

        {/* Bed */}

        <div>
          <label className="mb-2 block font-semibold">
            Available Bed
          </label>

          <select
            className="w-full rounded-lg border p-3 disabled:bg-gray-100"
            value={admission.bed}
            disabled={
              !admission.ward ||
              loadingBeds
            }
            onChange={(e) =>
              update(
                "bed",
                e.target.value
              )
            }
          >
            <option value="">
              {loadingBeds
                ? "Loading beds..."
                : !admission.ward
                  ? "Select ward first"
                  : "Select Bed"}
            </option>

            {beds.map((bed) => (
              <option
                key={bed.id}
                value={bed.id}
              >
                {bed.bed_number}

                {bed.room_number
                  ? ` — Room ${bed.room_number}`
                  : ""}

                {bed.bed_type
                  ? ` — ${bed.bed_type}`
                  : ""}
              </option>
            ))}
          </select>

          {admission.ward &&
            !loadingBeds &&
            beds.length === 0 && (
              <p className="mt-2 text-sm text-amber-600">
                No available beds found in
                this ward.
              </p>
            )}
        </div>

      </div>

      {/* ======================================================
          SELECTED BED INFORMATION
      ====================================================== */}

      {selectedBed && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">

          <h3 className="font-semibold text-blue-900">
            Selected Bed
          </h3>

          <div className="mt-4 grid gap-4 text-sm md:grid-cols-4">

            <div>
              <p className="text-blue-600">
                Bed
              </p>

              <p className="font-semibold text-blue-900">
                {selectedBed.bed_number}
              </p>
            </div>

            <div>
              <p className="text-blue-600">
                Type
              </p>

              <p className="font-semibold text-blue-900">
                {selectedBed.bed_type ||
                  "Standard"}
              </p>
            </div>

            <div>
              <p className="text-blue-600">
                Room
              </p>

              <p className="font-semibold text-blue-900">
                {selectedBed.room_number ||
                  "—"}
              </p>
            </div>

            <div>
              <p className="text-blue-600">
                Equipment
              </p>

              <p className="font-semibold text-blue-900">
                {selectedBed.oxygen_available
                  ? "Oxygen Available"
                  : "Standard"}
              </p>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================
          DIAGNOSIS
      ====================================================== */}

      <div>
        <label className="mb-2 block font-semibold">
          Admission Diagnosis
        </label>

        <textarea
          rows={3}
          className="w-full rounded-lg border p-4"
          placeholder="Enter the primary admission diagnosis..."
          value={admission.diagnosis}
          onChange={(e) =>
            update(
              "diagnosis",
              e.target.value
            )
          }
        />
      </div>

      {/* ======================================================
          DIET
      ====================================================== */}

      <div>
        <label className="mb-2 block font-semibold">
          Diet Orders
        </label>

        <input
          type="text"
          className="w-full rounded-lg border p-3"
          placeholder="Normal Diet / Diabetic Diet / NPO"
          value={admission.diet}
          onChange={(e) =>
            update(
              "diet",
              e.target.value
            )
          }
        />
      </div>

      {/* ======================================================
          NURSING
      ====================================================== */}

      <div>
        <label className="mb-2 block font-semibold">
          Nursing Instructions
        </label>

        <textarea
          rows={4}
          className="w-full rounded-lg border p-4"
          placeholder="Enter nursing instructions..."
          value={
            admission.nursingInstructions
          }
          onChange={(e) =>
            update(
              "nursingInstructions",
              e.target.value
            )
          }
        />
      </div>

      {/* ======================================================
          PRECAUTIONS
      ====================================================== */}

      <div>
        <label className="mb-2 block font-semibold">
          Special Precautions
        </label>

        <textarea
          rows={3}
          className="w-full rounded-lg border p-4"
          placeholder="Isolation, Fall Risk, Oxygen..."
          value={
            admission.precautions
          }
          onChange={(e) =>
            update(
              "precautions",
              e.target.value
            )
          }
        />
      </div>

      {/* ======================================================
          NOTES
      ====================================================== */}

      <div>
        <label className="mb-2 block font-semibold">
          Admission Notes
        </label>

        <textarea
          rows={4}
          className="w-full rounded-lg border p-4"
          placeholder="Additional admission notes..."
          value={admission.notes}
          onChange={(e) =>
            update(
              "notes",
              e.target.value
            )
          }
        />
      </div>

      {/* ======================================================
          CURRENT ADMISSION
      ====================================================== */}

      <div className="rounded-xl border">

        <div className="border-b px-5 py-4 font-semibold">
          Current Admission
        </div>

        <div className="p-5 text-gray-500">
          Patient is not currently admitted.
        </div>

      </div>

      {/* ======================================================
          ACTION
      ====================================================== */}

      <div className="flex justify-end">

        <button
          type="button"
          onClick={saveAdmission}
          disabled={
            saving ||
            loadingWards ||
            loadingBeds
          }
          className="rounded-lg bg-blue-700 px-8 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {saving
            ? "Admitting..."
            : "Admit Patient"}
        </button>

      </div>

    </div>
  );
}