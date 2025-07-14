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
 * - Select a specific date (within the next 4 months)
 * - Skip date selection for now
 * 
 * @param {Object} props
 * @param {Function} props.onNext - Callback function to proceed to next question
 * @param {Function} props.onBack - Callback function to return to previous question
 */
export default function EventDateQuestion({ onNext, onBack }) {
  const [selectedDate, setSelectedDate] = useState(null);
  const [dateError, setDateError] = useState('');

  // Calculate date limits - simplified approach
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Set to start of day
  
  // Calculate tomorrow as the minimum selectable date
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  // Calculate max date by adding exactly 4 months
  const maxDate = new Date(today);
  maxDate.setMonth(maxDate.getMonth() + 4);
  // If we're at the end of a month and adding months pushes us to a different day,
  // set to the last day of the target month
  if (maxDate.getDate() !== today.getDate()) {
    maxDate.setDate(0); // This sets to the last day of the previous month
  }
  
  console.log('Today:', today.toDateString());
  console.log('Tomorrow (min date):', tomorrow.toDateString());
  console.log('Max date (4 months from today):', maxDate.toDateString());

  /**
   * Handler for skipping date selection
   */
  const handleSkip = () => {
    onNext(null);
  };

  /**
   * Handler for date selection with validation
   */
  const handleDateSelect = (date) => {
    if (!date) return;
    
    // Clear any previous error
    setDateError('');
    
    // Normalize dates to avoid time comparison issues
    const selectedDateNormalized = new Date(date);
    selectedDateNormalized.setHours(0, 0, 0, 0);
    
    const todayNormalized = new Date(today);
    todayNormalized.setHours(0, 0, 0, 0);
    
    const tomorrowNormalized = new Date(tomorrow);
    tomorrowNormalized.setHours(0, 0, 0, 0);
    
    const maxDateNormalized = new Date(maxDate);
    maxDateNormalized.setHours(0, 0, 0, 0);
    
    console.log('Selected date:', selectedDateNormalized.toDateString());
    console.log('Max date:', maxDateNormalized.toDateString());
    console.log('Is selected date > maxDate?', selectedDateNormalized > maxDateNormalized);
    
    // Check if date is beyond 4 months
    if (selectedDateNormalized > maxDateNormalized) {
      setDateError('This date is too far in the future! Please select a date within the next 4 months.');
      setSelectedDate(null);
      return;
    }
    
    // Check if date is today or in the past
    if (selectedDateNormalized < tomorrowNormalized) {
      if (selectedDateNormalized.getTime() === todayNormalized.getTime()) {
        setDateError('You cannot select today\'s date. Please choose a date starting from tomorrow.');
      } else {
        setDateError('Event date cannot be in the past. Please select a date from tomorrow onwards.');
      }
      setSelectedDate(null);
      return;
    }
    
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
          Please select a date starting from tomorrow, within the next 4 months.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-8">
        <div className="flex flex-col items-center space-y-6">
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
            .react-datepicker__day--disabled {
              background-color: #f8fafc;
              color: #cbd5e1;
              cursor: not-allowed;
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
          
          {/* Date picker container with error popup */}
          <div className="relative p-4">
            <DatePicker
              selected={selectedDate}
              onChange={handleDateSelect}
              minDate={tomorrow}
              maxDate={maxDate}
              dateFormat="MMMM d, yyyy"
              placeholderText="Select a date"
              className="w-full text-center text-lg p-2 rounded-md border-2 border-input focus:border-primary focus:outline-none"
              showPopperArrow={false}
              inline
              filterDate={(date) => {
                // Additional filter to prevent selection of dates beyond 4 months and before tomorrow
                const dateNormalized = new Date(date);
                dateNormalized.setHours(0, 0, 0, 0);
                const maxDateNormalized = new Date(maxDate);
                maxDateNormalized.setHours(0, 0, 0, 0);
                const tomorrowNormalized = new Date(tomorrow);
                tomorrowNormalized.setHours(0, 0, 0, 0);
                return dateNormalized >= tomorrowNormalized && dateNormalized <= maxDateNormalized;
              }}
            />
            
            {/* Error popup positioned next to the calendar */}
            {dateError && (
              <div className="absolute top-4 left-full ml-4 z-50 w-64">
                <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 shadow-lg">
                  <div className="flex items-start gap-3">
                    <div className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                      !
                    </div>
                    <div>
                      <p className="text-red-800 font-semibold text-sm">
                        Date Not Allowed
                      </p>
                      <p className="text-red-700 text-xs mt-1">
                        {dateError}
                      </p>
                    </div>
                  </div>
                  {/* Arrow pointing to calendar */}
                  <div className="absolute top-4 -left-2 w-4 h-4 bg-red-100 border-l-2 border-b-2 border-red-300 transform rotate-45"></div>
                </div>
              </div>
            )}
            
            {/* Error message for mobile/small screens (fallback) */}
            {dateError && (
              <div className="block lg:hidden mt-4 w-full max-w-md mx-auto">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                  <p className="text-red-800 font-medium">
                    Date Not Allowed
                  </p>
                  <p className="text-red-700 text-sm mt-1">
                    {dateError}
                  </p>
                </div>
              </div>
            )}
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