import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";
import { disconnectStrava } from "@/api/activity/activity";
import { useState, useEffect } from "react";

export default function ConnectedApps({ userData }) {
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Update local state when userData changes
  useEffect(() => {
    setIsConnected(
      userData?.authProviders?.some((auth) => auth.provider === "STRAVA")
    );
  }, [userData]);

  // Check if Strava is the only auth provider
  const isStravaOnlyProvider =
    userData?.authProviders?.length === 1 &&
    userData?.authProviders?.some((auth) => auth.provider === "STRAVA");

  const handleDisconnectStrava = async () => {
    try {
      setIsLoading(true);
      await disconnectStrava();

      // Update local state immediately
      setIsConnected(false);
    } catch (error) {
      console.error("Error disconnecting Strava:", error);
      alert("Failed to disconnect Strava. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStravaConnect = () => {
    window.location.href =
      "https://www.strava.com/oauth/authorize?client_id=121356&response_type=code&redirect_uri=http://localhost:5173/strava/callback&approval_prompt=auto&scope=activity:read_all";
  };

  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-orange-100 rounded-lg">
            <Zap className="w-4 h-4 text-orange-600" />
          </div>
          <CardTitle className="text-base">Connected Apps</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-2">
        {isConnected ? (
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-orange-50 border border-green-200 rounded-xl hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center shadow-sm">
                <svg
                  className="w-4 h-4 text-white"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.599h4.172L10.463 0l-7.519 13.828h4.172" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-800 text-sm">
                    STRAVA
                  </span>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-green-700">
                      Connected
                    </span>
                  </div>
                </div>
                <p className="text-xs text-gray-600">
                  Activity tracking enabled
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700 border-red-300 hover:border-red-400 text-xs px-3 py-1.5"
              onClick={handleDisconnectStrava}
              disabled={isLoading || isStravaOnlyProvider}
            >
              {isLoading
                ? "Disconnecting..."
                : isStravaOnlyProvider
                ? "Auth Method"
                : "Disconnect"}
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-orange-50 border border-gray-200 rounded-xl hover:shadow-md hover:border-orange-300 transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-gray-500"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.599h4.172L10.463 0l-7.519 13.828h4.172" />
                </svg>
              </div>
              <div>
                <span className="font-semibold text-gray-700 text-sm">
                  STRAVA
                </span>
                <p className="text-xs text-gray-500">
                  Connect to sync activities
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="bg-orange-500 hover:bg-orange-600 text-white border-orange-500 hover:border-orange-600 text-xs px-3 py-1.5"
              onClick={handleStravaConnect}
            >
              Connect
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
