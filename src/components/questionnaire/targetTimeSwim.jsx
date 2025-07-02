import { useState } from "react";
import { Card, CardHeader, CardContent } from "../ui/card";
import { Button } from "../ui/button";

export default function TargetTimeSwim({ onNext, onBack }) {
  const [pace, setPace] = useState("");

  const handleSubmit = () => {
    if (pace) onNext(pace);
  };

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <h1 className="text-3xl font-semibold text-center">Swimming Goal</h1>
        <p className="text-xl text-center mt-4">
          What is your target pace for the event?
        </p>
        <p className="text-center text-gray-500">Please enter your goal in min/100m.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <input
          type="text"
          value={pace}
          onChange={e => setPace(e.target.value)}
          placeholder="e.g. 1:45"
          className="w-full p-3 border rounded-lg text-center text-xl"
        />
        <div className="flex justify-between mt-8">
          <Button onClick={onBack} variant="outline">Back</Button>
          <Button onClick={handleSubmit} variant="default" disabled={!pace}>Next</Button>
        </div>
      </CardContent>
    </Card>
  );
}
