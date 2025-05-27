import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";

/**
 * HealthIssuesQuestion Component
 * 
 * Allows users to input any health issues or injuries that should be considered
 * when creating their training plan. Users can either:
 * - Enter their health issues in a text area
 * - Click "No" if they have no health issues
 * 
 * @param {Object} props
 * @param {Function} props.onNext - Callback function to proceed to next question
 * @param {Function} props.onBack - Callback function to return to previous question
 */
export default function HealthIssuesQuestion({ onNext, onBack }) {
  // State to store the user's input text
  const [healthIssues, setHealthIssues] = useState('');

  /**
   * Handler for when user indicates they have no health issues
   */
  const handleNoIssues = () => {
    onNext(null);
  };

  /**
   * Handler for submitting health issues text
   * Only proceeds if the input contains non-whitespace characters
   */
  const handleSubmit = () => {
    if (healthIssues.trim()) {
      onNext(healthIssues.trim());
    }
  };

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="text-3xl text-center">Personal fitness questions</CardTitle>
        <CardDescription className="text-2xl text-center mt-8">
          5. Do you have any health issues or injuries we should consider when creating your training plan?
        </CardDescription>
        <CardDescription className="text-center mt-2">
          Please fill out the input field or choose no.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Text area for health issues description */}
        <Textarea
          value={healthIssues}
          onChange={(e) => setHealthIssues(e.target.value)}
          placeholder="Describe any health issues or injuries..."
          className="min-h-[120px] resize-none"
        />
        
        {/* Quick action button for no health issues */}
        <Button
          onClick={handleNoIssues}
          variant="default"
          className="w-full"
        >
          No
        </Button>

        {/* Navigation buttons */}
        <div className="flex justify-between mt-8">
          <Button
            onClick={onBack}
            variant="outline"
          >
            Back
          </Button>
          <Button
            onClick={handleSubmit}
            variant="secondary"
            disabled={!healthIssues.trim()}
          >
            Next
          </Button>
        </div>
      </CardContent>
    </Card>
  );
} 