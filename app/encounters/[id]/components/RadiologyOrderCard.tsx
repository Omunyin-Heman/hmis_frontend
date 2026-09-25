"use client";

interface RadiologyOrder {
  id: number;

  study_type?: {
    id: number;
    name: string;
    modality?: string;
  };

  priority: string;

  status: string;

  indication: string;

  created_at?: string;
}

interface Props {
  order: RadiologyOrder;
  selected?: boolean;
  onClick: () => void;
}

export default function RadiologyOrderCard({
  order,
  selected = false,
  onClick,
}: Props) {
  function statusColor(status: string) {
    switch (status.toLowerCase()) {
      case "ordered":
        return "bg-yellow-100 text-yellow-800";

      case "scheduled":
        return "bg-blue-100 text-blue-800";

      case "in progress":
        return "bg-indigo-100 text-indigo-800";

      case "completed":
        return "bg-green-100 text-green-800";

      case "reported":
        return "bg-purple-100 text-purple-800";

      case "verified":
        return "bg-emerald-100 text-emerald-800";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  function priorityColor(priority: string) {
    switch (priority.toLowerCase()) {
      case "stat":
        return "text-red-600";

      case "urgent":
        return "text-orange-600";

      default:
        return "text-gray-600";
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-xl border p-4 text-left transition-all hover:border-blue-500 hover:shadow-md ${
        selected
          ? "border-blue-600 bg-blue-50"
          : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-start justify-between">

        <div>

          <h3 className="font-semibold text-gray-900">
            {order.study_type?.name ?? "Unknown Study"}
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            {order.study_type?.modality ?? "Radiology"}
          </p>

        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(
            order.status
          )}`}
        >
          {order.status}
        </span>

      </div>

      <div className="mt-4">

        <p className="line-clamp-2 text-sm text-gray-600">
          {order.indication || "No clinical indication provided."}
        </p>

      </div>

      <div className="mt-4 flex items-center justify-between text-sm">

        <span className={priorityColor(order.priority)}>
          {order.priority}
        </span>

        <span className="text-gray-400">
          #{order.id}
        </span>

      </div>
    </button>
  );
}