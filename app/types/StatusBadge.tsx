import { WorklistStatus } from "../types/radiology";

interface Props {
  status: WorklistStatus;
}

export default function StatusBadge({
  status,
}: Props) {
  const styles = {
    Waiting:
      "bg-amber-100 text-amber-800",

    Scheduled:
      "bg-sky-100 text-sky-800",

    "In Progress":
      "bg-emerald-100 text-emerald-800",

    Completed:
      "bg-violet-100 text-violet-800",

    Reported:
      "bg-indigo-100 text-indigo-800",

    Cancelled:
      "bg-red-100 text-red-800",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}