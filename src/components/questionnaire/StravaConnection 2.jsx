import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Button } from "../ui/button";

/**
 * StravaConnection Component
 * 
 * Provides interface for connecting user's Strava account to the application.
 * Users can either:
 * - Connect their Strava account (OAuth flow to be implemented)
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
   * Currently implements a mock connection with a loading state
   * TODO: Implement actual Strava OAuth flow
   */
  const handleConnect = () => {
    setIsConnecting(true);
    // Here you would implement the actual Strava OAuth flow
    // For now, we'll just simulate a connection
    setTimeout(() => {
      setIsConnecting(false);
      onNext({ connected: true });
    }, 1000);
  };

  /**
   * Handles user's decision to skip Strava connection
   */
  const handleSkip = () => {
    onNext({ connected: false });
  };

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="text-3xl text-center">Personal fitness questions</CardTitle>
        <CardDescription className="text-2xl text-center mt-8">
          6. Have you connected to Strava yet?
        </CardDescription>
        <CardDescription className="text-center mt-2">
          Please connect to Strava via the link or skip if you don't want to include your personal data.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-col items-center space-y-4">
          {/* Strava connect button with loading state */}
          <Button
            onClick={handleConnect}
            disabled={isConnecting}
            variant="default"
            className="w-full"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15 19l-7-7 7-7" />
            </svg>
            {isConnecting ? "Connecting..." : "Connect with Strava"}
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