import { useState } from "react";
import { Card, CardHeader, CardContent } from "../ui/card";
import { Button } from "../ui/button";

//TargetTimeCycling Component
export default function TargetTimeCycling({ onNext, onBack }) {
  const [speed, setSpeed] = useState("");
  const [error, setError] = useState("");

  //function for validating speed format
  const isValidSpeedFormat = (value) => {
    if (!value.trim()) return false;

    const numValue = parseFloat(value.trim());
    
    if (isNaN(numValue)) return false;
    if (numValue <= 0) return false;
    if (numValue > 100) return false;

    return true;
  };

  // Get validation error message
  const getValidationError = (value) => {
    if (!value.trim()) return "";

    const numValue = parseFloat(value.trim());
    
    if (isNaN(numValue)) {
      return "Please enter a valid number";
    }

    if (numValue <= 0) {
      return "Speed must be greater than 0";
    }

    if (numValue > 100) {
      return "Please enter a realistic speed (under 100 km/h)";
    }

    return "";
  };

  //function for handling speed change
  const handleSpeedChange = (e) => {
    const value = e.target.value;
    setSpeed(value);
    setError(getValidationError(value));
  };

  //function for handling speed submission
  const handleSubmit = () => {
    if (isValidSpeedFormat(speed)) {
      onNext(speed.trim());
    }
  };

  const isValidSpeed = speed && isValidSpeedFormat(speed);

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <h1 className="text-3xl font-semibold text-center">Cycling Goal</h1>
        <p className="text-xl text-center mt-4">
          What is your target speed for the event?
        </p>
        <p className="text-center text-gray-500">Please enter your goal in km/h.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <input
            type="text"
            value={speed}
            onChange={handleSpeedChange}
            placeholder="e.g. 32"
            className={`w-full p-3 border rounded-lg text-center text-xl ${
              error ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}
        </div>
        <div className="flex justify-between mt-8">
          <Button onClick={onBack} variant="outline">Back</Button>
          <Button onClick={handleSubmit} variant="default" disabled={!isValidSpeed}>Next</Button>
        </div>
      </CardContent>
    </Card>
  );
}
