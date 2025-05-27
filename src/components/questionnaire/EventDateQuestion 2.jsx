import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Button } from "../ui/button";
import { Calendar } from "../ui/calendar";

/**
 * EventDateQuestion Component
 * 
 * Allows users to select a date for their special event using a calendar interface
 * Users can either:
 * - Select a specific date
 * - Skip date selection for now
 * 
 * @param {Object} props
 * @param {Function} props.onNext - Callback function to proceed to next question
 * @param {Function} props.onBack - Callback function to return to previous question
 */
export default function EventDateQuestion({ onNext, onBack }) {
  const [selectedDate, setSelectedDate] = useState(null);

  /**
   * Handler for skipping date selection
   */
  const handleSkip = () => {
    onNext(null);
  };

  /**
   * Handler for date selection
   */
  const handleDateSelect = (date) => {
    setSelectedDate(date);
  };

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="text-3xl text-center">Personal fitness questions</CardTitle>
        <CardDescription className="text-2xl text-center mt-8">
          4. Do you have a fixed date for your event?
        </CardDescription>
        <CardDescription className="text-center mt-2">
          Please select a date.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-col items-center space-y-6">
          {/* Calendar component */}
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            disabled={(date) => date < new Date()}
            className="rounded-md border shadow"
          />
          
          {/* Skip option */}
          <Button
            onClick={handleSkip}
            variant="link"
            className="text-muted-foreground"
          >
            Skip for now
          </Button>
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-between mt-8">
          <Button
            onClick={onBack}
            variant="outline"
          >
            Back
          </Button>
          <Button
            onClick={() => selectedDate && onNext(selectedDate)}
            variant="default"
            disabled={!selectedDate}
          >
            Next
          </Button>
        </div>
      </CardContent>
    </Card>
  );
} 