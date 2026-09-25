"use client";

import {
  User,
  Phone,
  Users,
  Shield,
  HeartPulse,
  ClipboardCheck,
} from "lucide-react";

interface RegistrationStepperProps {
  steps: string[];
  currentStep: number;
}

const icons = [
  User,
  Phone,
  Users,
  Shield,
  HeartPulse,
  ClipboardCheck,
];

export default function RegistrationStepper({
  steps,
  currentStep,
}: RegistrationStepperProps) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="flex items-center justify-between">

        {steps.map((step, index) => {
          const Icon = icons[index];

          const completed = index < currentStep;
          const active = index === currentStep;

          return (
            <div
              key={step}
              className="flex flex-1 items-center"
            >
              <div className="flex flex-col items-center">

                <div
                  className={`
                    flex h-14 w-14 items-center justify-center rounded-full
                    transition-all duration-300

                    ${
                      completed
                        ? "bg-green-600 text-white"
                        : active
                        ? "bg-blue-600 text-white ring-4 ring-blue-100"
                        : "bg-slate-200 text-slate-500"
                    }
                  `}
                >
                  <Icon size={24} />
                </div>

                <span
                  className={`
                    mt-3 text-sm font-medium text-center

                    ${
                      active
                        ? "text-blue-700"
                        : completed
                        ? "text-green-700"
                        : "text-slate-500"
                    }
                  `}
                >
                  {step}
                </span>

              </div>

              {index !== steps.length - 1 && (
                <div className="mx-3 h-1 flex-1 rounded-full bg-slate-200">

                  <div
                    className={`
                      h-full rounded-full transition-all duration-300

                      ${
                        completed
                          ? "w-full bg-green-500"
                          : "w-0 bg-blue-500"
                      }
                    `}
                  />

                </div>
              )}

            </div>
          );
        })}

      </div>

      <div className="mt-8">

        <div className="h-2 w-full rounded-full bg-slate-200">

          <div
            className="h-2 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 transition-all duration-500"
            style={{
              width: `${((currentStep + 1) / steps.length) * 100}%`,
            }}
          />

        </div>

        <div className="mt-3 flex justify-between text-sm text-slate-500">

          <span>
            Step {currentStep + 1} of {steps.length}
          </span>

          <span>
            {Math.round(((currentStep + 1) / steps.length) * 100)}% Complete
          </span>

        </div>

      </div>

    </div>
  );
}