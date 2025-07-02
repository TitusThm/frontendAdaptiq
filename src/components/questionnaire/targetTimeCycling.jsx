import { useState } from "react";
import { Card, CardHeader, CardContent } from "../ui/card";
import { Button } from "../ui/button";

export default function TargetTimeCycling({ onNext, onBack }) {
  const [speed, setSpeed] = useState("");

  const handleSubmit = () => {
    if (speed) onNext(speed);
  };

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
        <input
          type="number"
          value={speed}
          onChange={e => setSpeed(e.target.value)}
          placeholder="e.g. 32"
          className="w-full p-3 border rounded-lg text-center text-xl"
        />
        <div className="flex justify-between mt-8">
          <Button onClick={onBack} variant="outline">Back</Button>
          <Button onClick={handleSubmit} variant="default" disabled={!speed}>Next</Button>
        </div>
      </CardContent>
    </Card>
  );
}
