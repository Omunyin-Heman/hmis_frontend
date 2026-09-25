"use client";

interface LabTest {
  id: number;
  name: string;
}

interface LabOrderItem {
  id: number;
  test?: LabTest;
}

interface LabOrder {
  id: number;

  status: string;

  priority: string;

  created_at?: string;

  items?: LabOrderItem[];

  patient_name?: string;

  encounter?: number;
}

interface Props {
  order: LabOrder;

  selected: boolean;

  onClick: () => void;
}

function statusColor(status: string) {
  switch (status?.toLowerCase()) {
    case "completed":
      return "bg-green-100 text-green-700";

    case "processing":
      return "bg-blue-100 text-blue-700";

    case "collected":
      return "bg-purple-100 text-purple-700";

    case "cancelled":
      return "bg-red-100 text-red-700";

    default:
      return "bg-yellow-100 text-yellow-700";
  }
}

function priorityColor(priority: string) {
  switch (priority?.toLowerCase()) {
    case "stat":
      return "text-red-600";

    case "urgent":
      return "text-orange-600";

    default:
      return "text-gray-600";
  }
}

export default function LaboratoryOrderCard({
  order,
  selected,
  onClick,
}: Props) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-xl border p-4 text-left transition hover:shadow-md ${
        selected
          ? "border-blue-600 bg-blue-50"
          : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-center justify-between">

        <h3 className="font-semibold">
          Lab Order #{order.id}
        </h3>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(
            order.status
          )}`}
        >
          {order.status}
        </span>

      </div>

      <div className="mt-3">

        <div className="text-sm text-gray-500">
          Tests Requested
        </div>

        <div className="mt-1 font-medium">

          {order.items?.length ? (
            order.items
              .map((item) => item.test?.name)
              .filter(Boolean)
              .join(", ")
          ) : (
            <span className="text-gray-400">
              No tests
            </span>
          )}

        </div>

      </div>

      <div className="mt-4 flex items-center justify-between text-sm">

        <span
          className={`font-semibold ${priorityColor(
            order.priority
          )}`}
        >
          {order.priority}
        </span>

        <span className="text-gray-500">
          {order.created_at
            ? new Date(order.created_at).toLocaleDateString()
            : ""}
        </span>

      </div>

    </button>
  );
}