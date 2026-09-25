"use client";

import { useState } from "react";

import {
  ClipboardPlus,
  FlaskConical,
  Scan,
  Stethoscope,
  HeartPulse,
  Utensils,
  UserRound,
  Save,
  Plus,
  Trash2,
} from "lucide-react";

interface OrderItem {
  category: string;
  description: string;
  priority: string;
}

interface Props {
  onSave?: (orders: OrderItem[]) => void;
}

const ORDER_TYPES = [
  {
    icon: FlaskConical,
    label: "Laboratory",
  },
  {
    icon: Scan,
    label: "Radiology",
  },
  {
    icon: Stethoscope,
    label: "Procedure",
  },
  {
    icon: HeartPulse,
    label: "Nursing",
  },
  {
    icon: Utensils,
    label: "Diet",
  },
  {
    icon: UserRound,
    label: "Referral",
  },
];

export default function OrdersPanel({
  onSave,
}: Props) {

  const [orders, setOrders] = useState<OrderItem[]>([
    {
      category: "Laboratory",
      description: "",
      priority: "Routine",
    },
  ]);

  function addOrder() {
    setOrders([
      ...orders,
      {
        category: "Laboratory",
        description: "",
        priority: "Routine",
      },
    ]);
  }

  function updateOrder(
    index: number,
    field: keyof OrderItem,
    value: string
  ) {
    const updated = [...orders];
    updated[index][field] = value;
    setOrders(updated);
  }

  function removeOrder(index: number) {
    setOrders(
      orders.filter((_, i) => i !== index)
    );
  }

  function saveOrders() {
    onSave?.(orders);
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      {/* Header */}

      <div className="mb-8 flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-indigo-100 p-3">

            <ClipboardPlus
              className="text-indigo-600"
              size={22}
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Physician Orders (CPOE)
            </h2>

            <p className="text-sm text-slate-500">
              Laboratory, Imaging, Procedures, Referrals & Nursing Orders
            </p>

          </div>

        </div>

        <button
          onClick={saveOrders}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
        >
          <Save size={18} />
          Save Orders
        </button>

      </div>

      {/* Quick Order Categories */}

      <div className="mb-8 grid gap-4 md:grid-cols-3 xl:grid-cols-6">

        {ORDER_TYPES.map((item) => {

          const Icon = item.icon;

          return (

            <button
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-indigo-400 hover:bg-indigo-50"
            >

              <Icon
                size={28}
                className="mx-auto mb-3 text-indigo-600"
              />

              <p className="text-sm font-semibold">
                {item.label}
              </p>

            </button>

          );

        })}

      </div>

      {/* Orders */}

      <div className="space-y-5">

        {orders.map((order, index) => (

          <div
            key={index}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
          >

            <div className="grid gap-4 lg:grid-cols-[220px_1fr_180px_60px]">

              {/* Category */}

              <select
                value={order.category}
                onChange={(e) =>
                  updateOrder(
                    index,
                    "category",
                    e.target.value
                  )
                }
                className="rounded-xl border p-3"
              >

                <option>Laboratory</option>
                <option>Radiology</option>
                <option>Procedure</option>
                <option>Nursing</option>
                <option>Referral</option>
                <option>Diet</option>

              </select>

              {/* Description */}

              <input
                value={order.description}
                onChange={(e) =>
                  updateOrder(
                    index,
                    "description",
                    e.target.value
                  )
                }
                placeholder="Order description"
                className="rounded-xl border p-3"
              />

              {/* Priority */}

              <select
                value={order.priority}
                onChange={(e) =>
                  updateOrder(
                    index,
                    "priority",
                    e.target.value
                  )
                }
                className="rounded-xl border p-3"
              >

                <option>Routine</option>
                <option>Urgent</option>
                <option>STAT</option>

              </select>

              {/* Remove */}

              <button
                onClick={() => removeOrder(index)}
                className="rounded-xl bg-red-600 text-white hover:bg-red-700"
              >

                <Trash2
                  size={18}
                  className="mx-auto"
                />

              </button>

            </div>

          </div>

        ))}

      </div>

      {/* Add */}

      <div className="mt-8">

        <button
          onClick={addOrder}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-white hover:bg-emerald-700"
        >

          <Plus size={18} />

          Add Another Order

        </button>

      </div>

    </div>
  );
}