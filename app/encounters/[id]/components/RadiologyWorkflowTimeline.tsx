"use client";

import type { RadiologyOrderStatus, RadiologyReportStatus } from "@/app/types/radiology-api";

interface Props {
  status: RadiologyOrderStatus | string;
  reportStatus?: RadiologyReportStatus | null;
  hasImages?: boolean;
}

const steps = [
  "Ordered",
  "Scheduled",
  "In Progress",
  "Study Completed",
  "Images Uploaded",
  "Report Finalized",
  "Report Verified",
];

export default function RadiologyWorkflowTimeline({
  status,
  reportStatus,
  hasImages = false,
}: Props) {
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === "cancelled") {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold">Workflow Status</h2>
        <div className="rounded-lg bg-red-50 p-4 font-semibold text-red-700">
          This radiology order has been cancelled.
        </div>
      </div>
    );
  }

  const completedSteps = new Set<string>(["Ordered"]);

  if (
    normalizedStatus === "scheduled" ||
    normalizedStatus === "in progress" ||
    normalizedStatus === "completed" ||
    normalizedStatus === "reported" ||
    normalizedStatus === "verified"
  ) {
    completedSteps.add("Scheduled");
  }

  if (
    normalizedStatus === "in progress" ||
    normalizedStatus === "completed" ||
    normalizedStatus === "reported" ||
    normalizedStatus === "verified"
  ) {
    completedSteps.add("In Progress");
  }

  if (
    normalizedStatus === "completed" ||
    normalizedStatus === "reported" ||
    normalizedStatus === "verified"
  ) {
    completedSteps.add("Study Completed");
  }

  if (hasImages) {
    completedSteps.add("Images Uploaded");
  }

  if (
    reportStatus === "Final" ||
    reportStatus === "Verified" ||
    normalizedStatus === "reported" ||
    normalizedStatus === "verified"
  ) {
    completedSteps.add("Report Finalized");
  }

  if (
    reportStatus === "Verified" ||
    normalizedStatus === "verified"
  ) {
    completedSteps.add("Report Verified");
  }

  return (
    <div className="rounded-xl border bg-white p-6">
      <h2 className="mb-6 text-lg font-bold">
        Workflow Status
      </h2>

      <div className="space-y-4">
        {steps.map((step) => {
          const completed = completedSteps.has(step);

          return (
            <div key={step} className="flex items-center gap-4">
              <div
                aria-label={completed ? "Completed" : "Pending"}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  completed
                    ? "border-green-600 bg-green-600 text-white"
                    : "border-gray-300"
                }`}
              >
                {completed && <span aria-hidden="true">✓</span>}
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
