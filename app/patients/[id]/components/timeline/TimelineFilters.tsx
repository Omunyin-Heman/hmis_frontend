"use client";

interface Props {
  selected: string;
  onChange: (value: string) => void;
}

const filters = [
  "All",
  "Vitals",
  "Notes",
  "Diagnosis",
  "Treatment",
  "Order",
  "Lab",
  "Admission",
];

export default function TimelineFilters({
  selected,
  onChange,
}: Props) {
  return (
    <div className="flex flex-wrap gap-2 mb-6">

      {filters.map((item) => (
        <button
          key={item}
          onClick={() => onChange(item)}
          className={`px-4 py-2 rounded-full text-sm ${
            selected === item
              ? "bg-blue-700 text-white"
              : "bg-gray-100"
          }`}
        >
          {item}
        </button>
      ))}

    </div>
  );
}