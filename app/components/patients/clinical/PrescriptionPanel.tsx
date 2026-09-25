"use client";

import { useState } from "react";

import {
  Pill,
  Save,
  Plus,
  Trash2,
  AlertTriangle,
} from "lucide-react";

interface Prescription {
  medication: string;
  strength: string;
  dose: string;
  frequency: string;
  route: string;
  duration: string;
  quantity: string;
  instructions: string;
}

interface Props {
  onSave?: (prescriptions: Prescription[]) => void;
}

export default function PrescriptionPanel({
  onSave,
}: Props) {

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([
    {
      medication: "",
      strength: "",
      dose: "",
      frequency: "BD",
      route: "Oral",
      duration: "5 Days",
      quantity: "",
      instructions: "",
    },
  ]);

  function addPrescription() {
    setPrescriptions([
      ...prescriptions,
      {
        medication: "",
        strength: "",
        dose: "",
        frequency: "BD",
        route: "Oral",
        duration: "5 Days",
        quantity: "",
        instructions: "",
      },
    ]);
  }

  function updatePrescription(
    index: number,
    field: keyof Prescription,
    value: string
  ) {
    const updated = [...prescriptions];
    updated[index][field] = value;
    setPrescriptions(updated);
  }

  function removePrescription(index: number) {
    setPrescriptions(
      prescriptions.filter((_, i) => i !== index)
    );
  }

  function savePrescriptions() {
    onSave?.(prescriptions);
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      {/* Header */}

      <div className="mb-8 flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-emerald-100 p-3">

            <Pill
              className="text-emerald-600"
              size={22}
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Electronic Prescription
            </h2>

            <p className="text-sm text-slate-500">
              Create prescriptions for dispensing
            </p>

          </div>

        </div>

        <button
          onClick={savePrescriptions}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
        >
          <Save size={18} />
          Save Prescription
        </button>

      </div>

      {/* AI Safety Alert */}

      <div className="mb-8 rounded-2xl border border-yellow-300 bg-yellow-50 p-5">

        <div className="flex items-center gap-3">

          <AlertTriangle
            className="text-yellow-600"
            size={22}
          />

          <div>

            <h3 className="font-semibold text-yellow-700">
              AI Medication Safety
            </h3>

            <p className="text-sm text-slate-600">
              Drug interactions, allergies, renal dosing and duplicate therapies
              will appear here after integration.
            </p>

          </div>

        </div>

      </div>

      {/* Prescriptions */}

      <div className="space-y-6">

        {prescriptions.map((drug, index) => (

          <div
            key={index}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
          >

            <div className="grid gap-4 lg:grid-cols-4">

              <input
                value={drug.medication}
                onChange={(e) =>
                  updatePrescription(
                    index,
                    "medication",
                    e.target.value
                  )
                }
                placeholder="Medication"
                className="rounded-xl border p-3"
              />

              <input
                value={drug.strength}
                onChange={(e) =>
                  updatePrescription(
                    index,
                    "strength",
                    e.target.value
                  )
                }
                placeholder="Strength"
                className="rounded-xl border p-3"
              />

              <input
                value={drug.dose}
                onChange={(e) =>
                  updatePrescription(
                    index,
                    "dose",
                    e.target.value
                  )
                }
                placeholder="Dose"
                className="rounded-xl border p-3"
              />

              <select
                value={drug.frequency}
                onChange={(e) =>
                  updatePrescription(
                    index,
                    "frequency",
                    e.target.value
                  )
                }
                className="rounded-xl border p-3"
              >
                <option>OD</option>
                <option>BD</option>
                <option>TDS</option>
                <option>QID</option>
                <option>PRN</option>
              </select>

              <select
                value={drug.route}
                onChange={(e) =>
                  updatePrescription(
                    index,
                    "route",
                    e.target.value
                  )
                }
                className="rounded-xl border p-3"
              >
                <option>Oral</option>
                <option>IV</option>
                <option>IM</option>
                <option>SC</option>
                <option>Topical</option>
                <option>Inhalation</option>
              </select>

              <input
                value={drug.duration}
                onChange={(e) =>
                  updatePrescription(
                    index,
                    "duration",
                    e.target.value
                  )
                }
                placeholder="Duration"
                className="rounded-xl border p-3"
              />

              <input
                value={drug.quantity}
                onChange={(e) =>
                  updatePrescription(
                    index,
                    "quantity",
                    e.target.value
                  )
                }
                placeholder="Quantity"
                className="rounded-xl border p-3"
              />

              <button
                onClick={() => removePrescription(index)}
                className="rounded-xl bg-red-600 text-white hover:bg-red-700"
              >
                <Trash2 className="mx-auto" size={18} />
              </button>

            </div>

            <textarea
              rows={3}
              value={drug.instructions}
              onChange={(e) =>
                updatePrescription(
                  index,
                  "instructions",
                  e.target.value
                )
              }
              placeholder="Special instructions..."
              className="mt-4 w-full rounded-xl border p-3"
            />

          </div>

        ))}

      </div>

      {/* Add Prescription */}

      <div className="mt-8">

        <button
          onClick={addPrescription}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Medication
        </button>

      </div>

    </div>
  );
}