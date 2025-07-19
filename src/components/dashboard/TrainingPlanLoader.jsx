import { useState, useEffect, useMemo } from "react";

export function TrainingPlanLoader() {
  const steps = useMemo(
    () => [
      "Fetching your fitness data...",
      "Analyzing your Strava activities...",
      "Personalizing your training plan...",
      "Finalizing your plan...",
    ],
    []
  );
  const [step, setStep] = useState(0);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setStep((s) => (s < steps.length - 1 ? s + 1 : s));
    }, 1200);
    return () => {
      clearInterval(stepInterval);
    };
  }, [steps]);

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <div className="flex flex-col items-center gap-4 p-6 rounded-lg shadow-lg bg-white border border-gray-200 w-80 h-24">
        <svg
          className="animate-spin h-8 w-8 text-purple-600"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v8z"
          ></path>
        </svg>
        <div className="text-sm font-semibold text-purple-700 text-center flex-1 flex items-center justify-center">
          {steps[step]}
        </div>
      </div>
    </div>
  );
}
