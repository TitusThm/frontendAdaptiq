import { useState } from "react";
import { Card, CardHeader, CardContent } from "../ui/card";
import { Button } from "../ui/button";

export default function TargetTimeTriathlon({ onNext, onBack }) {
  const [time, setTime] = useState("");

  const handleSubmit = () => {
    if (time) onNext(time);
  };

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <h1 className="text-3xl font-semibold text-center">Triathlon Goal</h1>
        <p className="text-xl text-center mt-4">
          What is your target total time for the event?
        </p>
        <p className="text-center text-gray-500">Please enter your goal in hh:mm:ss.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <input
          type="text"
          value={time}
          onChange={e => setTime(e.target.value)}
          placeholder="e.g. 2:45:00"
          className="w-full p-3 border rounded-lg text-center text-xl"
        />
        <div className="flex justify-between mt-8">
          <Button onClick={onBack} variant="outline">Back</Button>
          <Button onClick={handleSubmit} variant="default" disabled={!time}>Next</Button>
        </div>
      </CardContent>
    </Card>
  );
}
