"use client";

interface Props {
  level?: string;
}

export default function TriageBadge({ level = "GREEN" }: Props) {

  const colours = {
    RED: "bg-red-600",
    ORANGE: "bg-orange-500",
    YELLOW: "bg-yellow-500",
    GREEN: "bg-green-600",
  };

  return (
    <span
      className={`px-4 py-2 rounded-full text-white font-semibold ${
        colours[level as keyof typeof colours] || colours.GREEN
      }`}
    >
      {level}
    </span>
  );
}