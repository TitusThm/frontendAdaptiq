import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/card";
import { Button } from "../ui/button";
import stravaIcon from "@/assets/connect-with-strava.svg";

/**
 * StravaConnection Component
 *
 * Provides interface for connecting user's Strava account to the application.
 * Users can either:
 * - Connect their Strava account (OAuth flow)
 * - Skip the connection if they don't want to share their data
 *
 * @param {Object} props
 * @param {Function} props.onNext - Callback function to proceed to next question
 * @param {Function} props.onBack - Callback function to return to previous question
 */
export default function StravaConnection({ onNext, onBack }) {
  // Track the connection attempt state
  const [isConnecting, setIsConnecting] = useState(false);

  /**
   * Initiates the Strava connection process
   * Shows loading state and redirects to Strava OAuth
   */
  const handleConnect = () => {
    setIsConnecting(true);
    
    // Set a flag in sessionStorage to indicate we came from questionnaire
    sessionStorage.setItem('stravaRedirectSource', 'questionnaire');
    
    // Redirect to Strava OAuth (same URL as dashboard button)
    window.location.href = "https://www.strava.com/oauth/authorize?client_id=121356&response_type=code&redirect_uri=http://localhost:5173/strava/callback&approval_prompt=auto&scope=activity:read_all";
  };

  /**
   * Handles user's decision to skip Strava connection
   */
  const handleSkip = () => {
    onNext({ connected: false });
  };

  // Show loading card if connecting
  if (isConnecting) {
    return (
      <Card className="max-w-3xl mx-auto">
        <CardContent className="pt-12 pb-12">
          <div className="flex flex-col items-center space-y-6">
            {/* Discrete loading card */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col items-center space-y-4 max-w-sm">
              <div className="relative">
                <div className="w-8 h-8 border-2 border-orange-200 rounded-full"></div>
                <div className="absolute top-0 left-0 w-8 h-8 border-2 border-orange-500 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-700">Connecting to Strava</p>
                <p className="text-xs text-gray-500 mt-1">Redirecting to Strava authorization...</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Default state - show connection options
  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="text-3xl text-center">
          Personal fitness questions
        </CardTitle>
        <CardDescription className="text-2xl text-center mt-8">
          6. Have you connected to Strava yet?
        </CardDescription>
        <CardDescription className="text-center mt-2">
          Please connect to Strava via the link or skip if you don't want to
          include your personal data.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-col items-center space-y-4">
          {/* Strava connect button */}
          <Button
            onClick={handleConnect}
            disabled={isConnecting}
            variant="outline"
            className="w-full hover:bg-transparent hover:border-primary"
          >
            <img src={stravaIcon} alt="Strava" className="h-8" />
          </Button>

          {/* Skip option */}
          <Button
            onClick={handleSkip}
            variant="link"
            className="text-muted-foreground"
          >
            Skip for now
          </Button>
        </div>

        {/* Navigation */}
        <div className="flex justify-start mt-8">
          <Button onClick={onBack} variant="outline">
            Back
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
