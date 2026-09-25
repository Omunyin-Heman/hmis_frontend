"use client";

interface TimelineItemProps {
  title: string;
  description: string;
  time: string;
  color?: string;
}

export default function TimelineItem({
  title,
  description,
  time,
  color = "bg-blue-500",
}: TimelineItemProps) {
  return (
    <div className="flex gap-4">

      <div className="flex flex-col items-center">

        <div
          className={`w-4 h-4 rounded-full ${color}`}
        />

        <div className="flex-1 w-px bg-gray-300" />

      </div>

      <div className="pb-8">

        <h3 className="font-semibold">

          {title}

        </h3>

        <p className="text-gray-600 text-sm mt-1">

          {description}

        </p>

        <p className="text-xs text-gray-400 mt-2">

          {time}

        </p>

      </div>

    </div>
  );
}