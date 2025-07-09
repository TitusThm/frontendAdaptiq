import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Button } from "../ui/button";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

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
    // Create a new date that represents the selected day at noon UTC
    // This prevents timezone conversion issues
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    
    // Create date at noon UTC to avoid timezone issues
    const correctedDate = new Date(Date.UTC(year, month, day, 12, 0, 0, 0));
    
    setSelectedDate(correctedDate);
  };

  // Format the date for display
  const formatDate = (date) => {
    if (!date) return '';
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader className="space-y-6">
        <CardTitle className="text-3xl text-center">Personal fitness questions</CardTitle>
        <CardDescription className="text-2xl text-center">
          4. Do you have a fixed date for your event?
        </CardDescription>
        <CardDescription className="text-center text-lg text-muted-foreground">
          Please select a date.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-8">
        <div className="flex flex-col items-center space-y-6">
          {/* Selected date display */}
          <div className={`w-full max-w-md transition-all duration-200 ${selectedDate ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
            <div className="bg-accent/10 rounded-lg p-4 text-center">
              <p className="text-lg font-medium text-accent-foreground">
                Your event is scheduled for:
              </p>
              <p className="text-xl font-semibold text-primary mt-1">
                {formatDate(selectedDate)}
              </p>
            </div>
          </div>

          {/* Calendar component with custom styling */}
          <style>{`
            .react-datepicker {
              font-family: inherit;
              border: 2px solid #e2e8f0;
              border-radius: 1rem;
              padding: 1rem;
              background: white;
              box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            }
            .react-datepicker__header {
              background: white;
              border-bottom: none;
              padding-top: 0.5rem;
            }
            .react-datepicker__month {
              margin: 0.5rem;
            }
            .react-datepicker__day-name {
              color: #64748b;
              font-weight: 500;
              width: 2.5rem;
              margin: 0.2rem;
            }
            .react-datepicker__day {
              width: 2.5rem;
              height: 2.5rem;
              line-height: 2.5rem;
              margin: 0.2rem;
              border-radius: 9999px;
              transition: all 0.2s;
            }
            .react-datepicker__day:hover {
              background-color: #f1f5f9;
              color: #0f172a;
            }
            .react-datepicker__day--selected {
              background-color: #7c3aed !important;
              color: white !important;
            }
            .react-datepicker__day--keyboard-selected {
              background-color: #7c3aed !important;
              color: white !important;
            }
            .react-datepicker__day--today {
              background-color: #f1f5f9;
              font-weight: bold;
            }
            .react-datepicker__navigation {
              top: 1rem;
            }
            .react-datepicker__navigation-icon::before {
              border-color: #64748b;
            }
            .react-datepicker__current-month {
              font-size: 1.1rem;
              font-weight: 600;
              margin-bottom: 0.5rem;
            }
          `}</style>
          <div className="p-4">
            <DatePicker
              selected={selectedDate}
              onChange={handleDateSelect}
              minDate={new Date()}
              dateFormat="MMMM d, yyyy"
              placeholderText="Select a date"
              className="w-full text-center text-lg p-2 rounded-md border-2 border-input focus:border-primary focus:outline-none"
              showPopperArrow={false}
              inline
            />
          </div>
          
          {/* Skip option */}
          <Button
            onClick={handleSkip}
            variant="link"
            className="text-muted-foreground hover:text-primary transition-colors text-lg"
          >
            Skip for now
          </Button>
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-between pt-4">
          <Button
            onClick={onBack}
            variant="outline"
            size="lg"
            className="hover:bg-accent transition-colors"
          >
            Back
          </Button>
          <Button
            onClick={() => selectedDate && onNext(selectedDate)}
            variant="default"
            size="lg"
            disabled={!selectedDate}
            className="transition-colors"
          >
            Next
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}