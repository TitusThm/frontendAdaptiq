import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader } from "../ui/card";
import { Button } from "../ui/button";

/**
 * CompletionScreen Component
 * 
 * Final screen of the questionnaire that:
 * - Shows a success message with checkmark icon
 * - Provides a button to navigate to the dashboard
 * - Allows users to go back and review their answers
 * 
 * @param {Object} props
 * @param {Function} props.onBack - Callback function to return to previous question
 */
export default function CompletionScreen({ onBack, onProceed }) {
  const navigate = useNavigate();

  /**
   * Handles navigation to the dashboard page
   */
  const handleDashboardClick = () => {
    if (onProceed) {
      onProceed();
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-8 text-center">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">
            Thank you for your time. You've completed the personal fit.
          </h2>
          <p className="text-gray-600">
            You can now proceed to your personalized dashboard.
          </p>
        </div>

        <Button
          onClick={handleDashboardClick}
          variant="default"
          className="w-full"
        >
          Proceed to Dashboard
        </Button>

        <div className="flex justify-start">
          <Button
            onClick={onBack}
            variant="outline"
          >
            Back
          </Button>
        </div>
      </CardContent>
    </Card>
  );
} 