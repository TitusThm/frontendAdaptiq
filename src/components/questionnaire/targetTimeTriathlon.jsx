import { useState } from "react";
import { Card, CardHeader, CardContent } from "../ui/card";
import { Button } from "../ui/button";

//TargetTimeTriathlon Component
export default function TargetTimeTriathlon({ onNext, onBack }) {
  const [time, setTime] = useState("");
  const [error, setError] = useState("");

  // Validate time format (HH:MM) - pure validation without side effects
  const isValidTimeFormat = (value) => {
    if (!value.trim()) return false;

    // Check if format matches HH:MM (exactly 2 digits for hours and minutes)
    const timeRegex = /^([0-2][0-9]):([0-5][0-9])$/;

    if (!timeRegex.test(value.trim())) return false;

    // Additional validation: ensure reasonable time values for triathlon
    const [hours] = value.trim().split(":").map(Number);

    if (hours < 1) return false;
    if (hours > 23) return false;

    return true;
  };

  // Get validation error message
  const getValidationError = (value) => {
    if (!value.trim()) return "";

    const timeRegex = /^([0-2][0-9]):([0-5][0-9])$/;

    if (!timeRegex.test(value.trim())) {
      return "Please enter time in HH:MM format (e.g., 02:45)";
    }

    const [hours] = value.trim().split(":").map(Number);

    if (hours < 1) {
      return "Total time should be at least 01:00";
    }

    if (hours > 23) {
      return "Please enter a realistic time (under 24 hours)";
    }

    return "";
  };

  //function for handling time change
  const handleTimeChange = (e) => {
    const value = e.target.value;
    setTime(value);
    setError(getValidationError(value));
  };

  //function for handling time submission
  const handleSubmit = () => {
    if (isValidTimeFormat(time)) {
      onNext(time.trim());
    }
  };

  const isValidTime = time && isValidTimeFormat(time);

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <h1 className="text-3xl font-semibold text-center">Triathlon Goal</h1>
        <p className="text-xl text-center mt-4">
          What is your target total time for the event?
        </p>
        <p className="text-center text-gray-500">
          Please enter your goal in HH:MM format.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <input
            type="text"
            value={time}
            onChange={handleTimeChange}
            placeholder="e.g. 02:45"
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
            disabled={!isValidTime}
          >
            Next
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
