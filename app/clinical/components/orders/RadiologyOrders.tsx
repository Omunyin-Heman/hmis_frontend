"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Trash2,
  ScanLine,
} from "lucide-react";

interface Props {
  encounterId: number;
}

interface ImagingOrder {
  study: string;
  bodyPart: string;
  priority: "ROUTINE" | "URGENT" | "STAT";
  contrast: "NONE" | "WITH" | "WITHOUT";
  pregnancyStatus: string;
  indication: string;
  instructions: string;
}

const STUDIES = [
  "Chest X-Ray",
  "Abdominal X-Ray",
  "Pelvic X-Ray",
  "Skull X-Ray",
  "Lumbar Spine X-Ray",
  "Cervical Spine X-Ray",
  "CT Brain",
  "CT Chest",
  "CT Abdomen",
  "CT Pelvis",
  "MRI Brain",
  "MRI Spine",
  "MRI Knee",
  "MRI Shoulder",
  "Ultrasound Abdomen",
  "Pelvic Ultrasound",
  "Obstetric Ultrasound",
  "Breast Ultrasound",
  "Echocardiography",
  "ECG",
  "DEXA Scan",
  "Mammography",
];

const BODY_PARTS = [
  "Chest",
  "Head",
  "Neck",
  "Abdomen",
  "Pelvis",
  "Upper Limb",
  "Lower Limb",
  "Spine",
  "Heart",
  "Breast",
  "Whole Body",
];

export default function RadiologyOrders({
  encounterId,
}: Props) {
  const [search, setSearch] = useState("");

  const [orders, setOrders] = useState<ImagingOrder[]>([]);

  const filteredStudies = useMemo(() => {
    return STUDIES.filter((study) =>
      study.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  function addStudy(name: string) {
    if (orders.find((o) => o.study === name)) return;

    setOrders([
      ...orders,
      {
        study: name,
        bodyPart: "",
        priority: "ROUTINE",
        contrast: "NONE",
        pregnancyStatus: "Unknown",
        indication: "",
        instructions: "",
      },
    ]);

    setSearch("");
  }

  function updateOrder(
    index: number,
    field: keyof ImagingOrder,
    value: string
  ) {
    const updated = [...orders];

    updated[index] = {
      ...updated[index],
      [field]: value,
    };

    setOrders(updated);
  }

  function removeOrder(index: number) {
    setOrders(orders.filter((_, i) => i !== index));
  }

  async function submitOrders() {
    try {
      for (const order of orders) {
        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/clinical/orders/`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              encounter: encounterId,
              order_type: "RAD",
              item_name: order.study,
              priority: order.priority,
              description: JSON.stringify({
                body_part: order.bodyPart,
                indication: order.indication,
                contrast: order.contrast,
                pregnancy_status:
                  order.pregnancyStatus,
                instructions:
                  order.instructions,
              }),
            }),
          }
        );
      }

      alert("Radiology orders created.");

      setOrders([]);
    } catch (err) {
      console.error(err);

      alert("Unable to create orders.");
    }
  }

  return (
    <div className="space-y-6">

      {/* Search */}

      <div>

        <label className="block mb-2 font-medium">
          Search Imaging Study
        </label>

        <div className="relative">

          <Search
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />

          <input
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search imaging..."
            className="w-full rounded-xl border pl-10 py-3"
          />

        </div>

        {search && (

          <div className="mt-2 rounded-xl border bg-white max-h-64 overflow-auto">

            {filteredStudies.map((study) => (

              <button
                key={study}
                onClick={() => addStudy(study)}
                className="flex w-full justify-between border-b px-4 py-3 hover:bg-slate-50"
              >
                <span>{study}</span>

                <Plus size={18} />

              </button>

            ))}

          </div>

        )}

      </div>

      {/* Orders */}

      {orders.map((order, index) => (

        <div
          key={index}
          className="rounded-2xl border p-5"
        >

          <div className="mb-5 flex items-center justify-between">

            <div className="flex items-center gap-2">

              <ScanLine
                size={20}
                className="text-blue-600"
              />

              <h3 className="font-semibold">

                {order.study}

              </h3>

            </div>

            <button
              onClick={() => removeOrder(index)}
              className="text-red-600"
            >
              <Trash2 size={18} />
            </button>

          </div>

          <div className="grid md:grid-cols-2 gap-5">

            <div>

              <label className="text-sm font-medium">
                Body Part
              </label>

              <select
                value={order.bodyPart}
                onChange={(e) =>
                  updateOrder(
                    index,
                    "bodyPart",
                    e.target.value
                  )
                }
                className="mt-1 w-full rounded-xl border p-3"
              >
                <option value="">
                  Select
                </option>

                {BODY_PARTS.map((part) => (
                  <option key={part}>
                    {part}
                  </option>
                ))}

              </select>

            </div>

            <div>

              <label className="text-sm font-medium">
                Priority
              </label>

              <select
                value={order.priority}
                onChange={(e) =>
                  updateOrder(
                    index,
                    "priority",
                    e.target.value
                  )
                }
                className="mt-1 w-full rounded-xl border p-3"
              >
                <option value="ROUTINE">
                  Routine
                </option>

                <option value="URGENT">
                  Urgent
                </option>

                <option value="STAT">
                  STAT
                </option>

              </select>

            </div>

            <div>

              <label className="text-sm font-medium">
                Contrast
              </label>

              <select
                value={order.contrast}
                onChange={(e) =>
                  updateOrder(
                    index,
                    "contrast",
                    e.target.value
                  )
                }
                className="mt-1 w-full rounded-xl border p-3"
              >
                <option value="NONE">
                  None
                </option>

                <option value="WITH">
                  With Contrast
                </option>

                <option value="WITHOUT">
                  Without Contrast
                </option>

              </select>

            </div>

            <div>

              <label className="text-sm font-medium">
                Pregnancy Status
              </label>

              <select
                value={order.pregnancyStatus}
                onChange={(e) =>
                  updateOrder(
                    index,
                    "pregnancyStatus",
                    e.target.value
                  )
                }
                className="mt-1 w-full rounded-xl border p-3"
              >
                <option>
                  Unknown
                </option>

                <option>
                  Pregnant
                </option>

                <option>
                  Not Pregnant
                </option>

                <option>
                  Not Applicable
                </option>

              </select>

            </div>

            <div className="md:col-span-2">

              <label className="text-sm font-medium">
                Clinical Indication
              </label>

              <textarea
                rows={3}
                value={order.indication}
                onChange={(e) =>
                  updateOrder(
                    index,
                    "indication",
                    e.target.value
                  )
                }
                className="mt-1 w-full rounded-xl border p-3"
              />

            </div>

            <div className="md:col-span-2">

              <label className="text-sm font-medium">
                Special Instructions
              </label>

              <textarea
                rows={2}
                value={order.instructions}
                onChange={(e) =>
                  updateOrder(
                    index,
                    "instructions",
                    e.target.value
                  )
                }
                className="mt-1 w-full rounded-xl border p-3"
              />

            </div>

          </div>

        </div>

      ))}

      {orders.length > 0 && (

        <button
          onClick={submitOrders}
          className="rounded-xl bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
        >
          Create Radiology Orders ({orders.length})
        </button>

      )}

    </div>
  );
}