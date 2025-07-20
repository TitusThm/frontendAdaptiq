import { useState } from "react";

//SportSelectionQuestion Component
export default function SportSelectionQuestion({ onNext, onBack }) {
  const [selectedSports, setSelectedSports] = useState([]);

  const sports = [
    { id: "swimming", label: "Swimming" },
    { id: "cycling", label: "Cycling" },
    { id: "running", label: "Running" },
  ];

  //function for handling sport selection
  const handleSportToggle = (sportId) => {
    setSelectedSports((prev) => {
      if (prev.includes(sportId)) {
        return prev.filter((id) => id !== sportId);
      } else {
        return [...prev, sportId];
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto p-8 rounded-2xl border border-purple-200">
      <h1 className="text-3xl font-semibold mb-8 text-center">
        Personal fitness questions
      </h1>

      <div className="space-y-6">
        <div className="mb-8">
          <h2 className="text-2xl mb-2">
            4. Which sports do you want to improve?
          </h2>
          <p className="text-gray-500">
            Please select one or multiple of the boxes below.
          </p>
        </div>

        <div className="space-y-4">
          {sports.map((sport) => (
            <button
              key={sport.id}
              onClick={() => handleSportToggle(sport.id)}
              className={`w-full p-4 text-center rounded-lg transition-all
                ${
                  selectedSports.includes(sport.id)
                    ? "bg-purple-600 text-white"
                    : "bg-purple-100 hover:bg-purple-200 text-gray-800"
                }
              `}
            >
              {sport.label}
            </button>
          ))}
        </div>

        <div className="flex justify-between mt-8">
          <button
            onClick={onBack}
            className="px-6 py-2 rounded-lg bg-purple-100 hover:bg-purple-200 text-gray-800 transition-colors"
          >
            Back
          </button>
          <button
            onClick={() => selectedSports.length > 0 && onNext(selectedSports)}
            className={`px-6 py-2 rounded-lg transition-colors
              ${
                selectedSports.length > 0
                  ? "bg-purple-200 hover:bg-purple-300 text-gray-800"
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              }
            `}
            disabled={selectedSports.length === 0}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
