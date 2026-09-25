"use client";

interface Props {
  status: string;
}

const steps = [
  "Ordered",
  "Scheduled",
  "In Progress",
  "Images Uploaded",
  "Draft Report",
  "Verified",
];

export default function RadiologyWorkflowTimeline({
  status,
}: Props) {
  const currentIndex = Math.max(
    steps.findIndex(
      (step) =>
        step.toLowerCase() === status.toLowerCase()
    ),
    0
  );

  return (
    <div className="rounded-xl border bg-white p-6">

      <h2 className="text-lg font-bold mb-6">
        Workflow Status
      </h2>

      <div className="space-y-4">

        {steps.map((step, index) => {

          const completed = index <= currentIndex;

          return (

            <div
              key={step}
              className="flex items-center gap-4"
            >

              <div
                className={`h-5 w-5 rounded-full border-2 flex items-center justify-center

                ${
                  completed
                    ? "bg-green-600 border-green-600 text-white"
                    : "border-gray-300"
                }`}
              >
                {completed && "✓"}
              </div>

              <div
                className={
                  completed
                    ? "font-semibold text-green-700"
                    : "text-gray-500"
                }
              >
                {step}
              </div>

            </div>

          );

        })}

      </div>

    </div>
  );
}