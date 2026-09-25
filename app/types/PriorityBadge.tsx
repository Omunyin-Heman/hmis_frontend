import { WorklistPriority } from "../types/radiology";

interface Props {
  priority: WorklistPriority;
}

export default function PriorityBadge({
  priority,
}: Props) {
  const styles = {
    Routine:
      "bg-green-100 text-green-800",

    Urgent:
      "bg-orange-100 text-orange-800",

    STAT:
      "bg-red-100 text-red-800",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}