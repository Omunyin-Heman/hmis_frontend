"use client";

interface Props {
  status: string;
}

const workflow = [
  {
    key: "pending",
    label: "Order Created",
    description: "Laboratory order has been placed.",
  },
  {
    key: "collected",
    label: "Sample Collected",
    description: "Specimen has been collected.",
  },
  {
    key: "processing",
    label: "Processing",
    description: "Laboratory analysis in progress.",
  },
  {
    key: "completed",
    label: "Completed",
    description: "Results verified and available.",
  },
];

export default function LaboratoryWorkflowTimeline({
  status,
}: Props) {
  const currentIndex = workflow.findIndex(
    (step) => step.key === status
  );

  return (
    <div className="rounded-xl border bg-white p-6">

      <h2 className="text-xl font-bold">
        Laboratory Workflow
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Current progress of this laboratory order.
      </p>

      <div className="mt-8 space-y-6">

        {workflow.map((step, index) => {
          const completed = index <= currentIndex;

          return (
            <div
              key={step.key}
              className="flex items-start gap-4"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 font-bold
                  ${
                    completed
                      ? "border-green-600 bg-green-600 text-white"
                      : "border-gray-300 bg-white text-gray-400"
                  }`}
              >
                {completed ? "✓" : index + 1}
              </div>

              <div className="flex-1">

                <div
                  className={`font-semibold ${
                    completed
                      ? "text-green-700"
                      : "text-gray-500"
                  }`}
                >
                  {step.label}
                </div>

                <div className="mt-1 text-sm text-gray-500">
                  {step.description}
                </div>

              </div>

            </div>
          );
        })}

      </div>

    </div>
  );
}