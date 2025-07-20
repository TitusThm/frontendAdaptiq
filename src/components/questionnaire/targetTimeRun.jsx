import { useState } from "react";
import { Card, CardHeader, CardContent } from "../ui/card";
import { Button } from "../ui/button";

//TargetTimeRun Component
export default function TargetTimeRun({ onNext, onBack }) {
  const [pace, setPace] = useState("");
  const [error, setError] = useState("");

  //function for validating pace format
  const isValidPaceFormat = (value) => {
    if (!value.trim()) return false;

    // Check if format matches MM:SS (exactly 2 digits for minutes and seconds)
    const paceRegex = /^([0-5][0-9]):([0-5][0-9])$/;

    if (!paceRegex.test(value.trim())) return false;

    // Additional validation: ensure reasonable pace values
    const [minutes] = value.trim().split(":").map(Number);
    if (minutes < 3 || minutes > 59) return false;

    return true;
  };

  // Get validation error message
  const getValidationError = (value) => {
    if (!value.trim()) return "";

    const paceRegex = /^([0-5][0-9]):([0-5][0-9])$/;

    if (!paceRegex.test(value.trim())) {
      return "Please enter pace in MM:SS format (e.g., 05:30)";
    }

    const [minutes] = value.trim().split(":").map(Number);
    if (minutes < 3 || minutes > 59) {
      return "Minutes should be between 03 and 59";
    }

    return "";
  };

  //function for handling pace change
  const handlePaceChange = (e) => {
    const value = e.target.value;
    setPace(value);
    setError(getValidationError(value));
  };

  //function for handling pace submission
  const handleSubmit = () => {
    if (isValidPaceFormat(pace)) {
      onNext(pace.trim());
    }
  };

  const isValidPace = pace && isValidPaceFormat(pace);

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <h1 className="text-3xl font-semibold text-center">Running Goal</h1>
        <p className="text-xl text-center mt-4">
          What is your target pace for the event?
        </p>
        <p className="text-center text-gray-500">
          Please enter your goal in MM:SS format.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <input
            type="text"
            value={pace}
            onChange={handlePaceChange}
            placeholder="e.g. 05:30"
            className={`w-full p-3 border rounded-lg text-center text-xl ${
              error ? "border-red-500" : "border-gray-300"
            }`}
          />
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        </div>
        <div className="flex justify-between mt-8">
          <Button onClick={onBack} variant="outline">
            Back
          </Button>
          <Button
            onClick={handleSubmit}
            variant="default"
            disabled={!isValidPace}
          >
            Next
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
