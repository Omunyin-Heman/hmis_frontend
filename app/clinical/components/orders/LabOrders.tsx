"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Trash2,
  TestTube2,
} from "lucide-react";

interface Props {
  encounterId: number;
}

interface SelectedTest {
  name: string;
  priority: "ROUTINE" | "URGENT" | "STAT";
  specimen: string;
  indication: string;
}

const LAB_TESTS = [
  "Complete Blood Count (CBC)",
  "Blood Sugar (FBS)",
  "HbA1c",
  "Urea, Electrolytes & Creatinine (U&E)",
  "Liver Function Test (LFT)",
  "Renal Function Test (RFT)",
  "Lipid Profile",
  "Malaria Parasite",
  "Blood Group",
  "Urinalysis",
  "Urine Culture",
  "Stool Analysis",
  "Stool Culture",
  "HIV Test",
  "Hepatitis B",
  "Hepatitis C",
  "CRP",
  "ESR",
  "Pregnancy Test",
  "Typhoid Test",
];

const SPECIMENS = [
  "Blood",
  "Urine",
  "Stool",
  "CSF",
  "Sputum",
  "Swab",
];

export default function LabOrders({
  encounterId,
}: Props) {
  const [search, setSearch] = useState("");

  const [selectedTests, setSelectedTests] =
    useState<SelectedTest[]>([]);

  const filteredTests = useMemo(() => {
    return LAB_TESTS.filter((test) =>
      test.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  function addTest(name: string) {
    if (
      selectedTests.find(
        (test) => test.name === name
      )
    )
      return;

    setSelectedTests([
      ...selectedTests,
      {
        name,
        priority: "ROUTINE",
        specimen: "Blood",
        indication: "",
      },
    ]);

    setSearch("");
  }

  function updateTest(
    index: number,
    field: keyof SelectedTest,
    value: string
  ) {
    const updated = [...selectedTests];

    updated[index] = {
      ...updated[index],
      [field]: value,
    };

    setSelectedTests(updated);
  }

  function removeTest(index: number) {
    setSelectedTests(
      selectedTests.filter((_, i) => i !== index)
    );
  }

  async function submitOrders() {
    if (!selectedTests.length) return;

    try {
      for (const test of selectedTests) {
        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/clinical/orders/`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              encounter: encounterId,
              order_type: "LAB",
              item_name: test.name,
              priority: test.priority,
              description:
                test.indication,
            }),
          }
        );
      }

      alert(
        `${selectedTests.length} laboratory orders created.`
      );

      setSelectedTests([]);
    } catch (err) {
      console.error(err);

      alert(
        "Unable to create laboratory orders."
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Search */}

      <div>
        <label className="mb-2 block font-medium">
          Search Laboratory Test
        </label>

        <div className="relative">
          <Search
            className="absolute left-3 top-3 text-slate-400"
            size={18}
          />

          <input
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className="w-full rounded-xl border pl-10 pr-4 py-3"
            placeholder="Search laboratory test..."
          />
        </div>

        {search && (
          <div className="mt-2 max-h-60 overflow-y-auto rounded-xl border bg-white">
            {filteredTests.map((test) => (
              <button
                key={test}
                type="button"
                onClick={() => addTest(test)}
                className="flex w-full items-center justify-between border-b px-4 py-3 text-left hover:bg-slate-50"
              >
                <span>{test}</span>

                <Plus size={18} />
              </button>
            ))}

            {filteredTests.length === 0 && (
              <div className="p-4 text-sm text-slate-500">
                No matching tests.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selected Tests */}

      <div className="space-y-4">
        {selectedTests.map((test, index) => (
          <div
            key={index}
            className="rounded-2xl border p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TestTube2
                  size={20}
                  className="text-blue-600"
                />

                <h3 className="font-semibold">
                  {test.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() =>
                  removeTest(index)
                }
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 size={18} />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="text-sm font-medium">
                  Priority
                </label>

                <select
                  value={test.priority}
                  onChange={(e) =>
                    updateTest(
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
                  Specimen
                </label>

                <select
                  value={test.specimen}
                  onChange={(e) =>
                    updateTest(
                      index,
                      "specimen",
                      e.target.value
                    )
                  }
                  className="mt-1 w-full rounded-xl border p-3"
                >
                  {SPECIMENS.map((specimen) => (
                    <option
                      key={specimen}
                    >
                      {specimen}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="text-sm font-medium">
                  Clinical Indication
                </label>

                <textarea
                  value={test.indication}
                  onChange={(e) =>
                    updateTest(
                      index,
                      "indication",
                      e.target.value
                    )
                  }
                  className="mt-1 w-full rounded-xl border p-3"
                  rows={3}
                  placeholder="Clinical reason for requesting this investigation..."
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedTests.length > 0 && (
        <button
          type="button"
          onClick={submitOrders}
          className="rounded-xl bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
        >
          Create Laboratory Orders (
          {selectedTests.length})
        </button>
      )}
    </div>
  );
}