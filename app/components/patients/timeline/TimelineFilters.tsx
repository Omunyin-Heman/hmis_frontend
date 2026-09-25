"use client";

interface TimelineFiltersState {
  encounters: boolean;
  admissions: boolean;
  laboratory: boolean;
  radiology: boolean;
  medications: boolean;
  procedures: boolean;
  notes: boolean;
}

interface TimelineFiltersProps {
  filters: TimelineFiltersState;
  onChange: React.Dispatch<
    React.SetStateAction<TimelineFiltersState>
  >;
}

export default function TimelineFilters({
  filters,
  onChange,
}: TimelineFiltersProps) {
  const toggleFilter = (
    key: keyof TimelineFiltersState
  ) => {
    onChange((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const items: {
    key: keyof TimelineFiltersState;
    label: string;
  }[] = [
    { key: "encounters", label: "Encounters" },
    { key: "admissions", label: "Admissions" },
    { key: "laboratory", label: "Laboratory" },
    { key: "radiology", label: "Radiology" },
    { key: "medications", label: "Medications" },
    { key: "procedures", label: "Procedures" },
    { key: "notes", label: "Clinical Notes" },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-800">
          Timeline Filters
        </h3>

        <p className="text-sm text-slate-500">
          Choose which clinical events should appear.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {items.map((item) => {
          const active = filters[item.key];

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => toggleFilter(item.key)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                active
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}