import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import MainLayout from "../../components/layouts/MainLayout";
import stravaIcon from "@/assets/connect-with-strava.svg";
import { checkForAchievements } from "@/api/achievement/achievements";
import { toast } from "sonner";

export default function StravaCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const code = params.get("code");
    console.log("Strava callback - code:", code);
    console.log("Strava callback - token:", token);

    // Check if user came from questionnaire
    const redirectSource = sessionStorage.getItem("stravaRedirectSource");
    const isFromQuestionnaire = redirectSource === "questionnaire";
    console.log("Strava callback - isFromQuestionnaire:", isFromQuestionnaire);

    if (code && token) {
      console.log("Strava callback - Starting API call to exchange code");
      fetch("http://localhost:3000/strava/exchange", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      })
        .then((res) => {
          console.log("Strava callback - API response status:", res.status);
          if (!res.ok) throw new Error("Failed to exchange Strava code");
          return res.json();
        })
        .then((data) => {
          console.log("Strava callback - API success, data:", data);

          // Check for auto-matched sessions from Strava import
          if (data.matchedSessions && data.matchedSessions.length > 0) {
            console.log(
              "Strava callback - Found matched sessions:",
              data.matchedSessions
            );

            // Store the notification data for the dashboard to pick up
            const notifications = data.matchedSessions.map((match) => ({
              type: "success",
              message: `We marked your ${match.session.type.toLowerCase()} session as done, as you uploaded a matching activity via Strava.`,
              timestamp: new Date(),
              sessionTitle: match.session.title,
              activityName: match.activity.name,
            }));
            sessionStorage.setItem(
              "stravaAutoMatchNotifications",
              JSON.stringify(notifications)
            );

            const newAchievements = checkForAchievements();
            if (newAchievements) {
              console.log(
                "Strava callback - Found new achievements:",
                newAchievements
              );
              // show the achievements
              for (const achievement of newAchievements) {
                toast.success(`🏆 New Achievement: ${achievement.name}`, {
                  description:
                    achievement.description || "Keep up the great work!",
                  duration: 5000,
                });
              }
            }
          }

          // Clean up the redirect source flag only after success
          sessionStorage.removeItem("stravaRedirectSource");

          if (isFromQuestionnaire) {
            console.log(
              "Strava callback - Redirecting to questionnaire with success"
            );
            // Redirect back to questionnaire with completion step and Strava connected flag
            navigate("/questionnaire?step=completion&strava=connected");
          } else {
            console.log("Strava callback - Redirecting to dashboard");
            // Normal flow - redirect to dashboard
            navigate("/dashboard");
          }
        })
        .catch((err) => {
          console.error("Strava callback - API error:", err);
          // Clean up the redirect source flag on error
          sessionStorage.removeItem("stravaRedirectSource");

          if (isFromQuestionnaire) {
            console.log(
              "Strava callback - Redirecting to questionnaire with failure"
            );
            alert("Strava connection failed: " + err.message);
            navigate("/questionnaire?step=completion&strava=failed");
          } else {
            alert("Strava connection failed: " + err.message);
            console.log(
              "Strava callback - Redirecting to dashboard after error"
            );
            navigate("/dashboard");
          }
        });
    } else if (code && !token) {
      // If we have a code but no token yet, wait for token to load
      console.log(
        "Strava callback - Have code but waiting for token to load..."
      );
      // Don't clear sessionStorage or redirect yet, let the effect run again when token loads
    } else {
      console.log("Strava callback - No code parameter, treating as failure");
      // Clean up the redirect source flag only when there's truly no code
      sessionStorage.removeItem("stravaRedirectSource");

      if (isFromQuestionnaire) {
        console.log(
          "Strava callback - Redirecting to questionnaire with failure (no code)"
        );
        navigate("/questionnaire?step=completion&strava=failed");
      } else {
        console.log("Strava callback - Redirecting to dashboard (no code)");
        navigate("/dashboard");
      }
    }
  }, [location, token, navigate]);

  return (
    <div className="relative">
      <MainLayout>
        <div className="py-16">
          <div className="max-w-lg mx-auto px-4">
            {/* Header Section */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">A</span>
                </div>
                <div className="w-8 h-1 bg-gradient-to-r from-purple-400 to-orange-400 rounded-full"></div>
                <img src={stravaIcon} alt="Strava" className="h-10" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Connecting to Strava
              </h1>
              <p className="text-gray-600">
                We're securely linking your Strava account to ADAPTIQ
              </p>
            </div>

            {/* Main Card */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              {/* Progress Header */}
              <div className="bg-gradient-to-r from-purple-500 to-orange-500 p-4">
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">
                      Establishing Connection
                    </span>
                  </div>
                  <div className="text-xs opacity-75">Almost done...</div>
                </div>
              </div>

              {/* Content */}
              <div className="p-8">
                {/* Animated Connection Flow */}
                <div className="flex items-center justify-center mb-8">
                  <div className="flex items-center space-x-6">
                    {/* ADAPTIQ Icon */}
                    <div className="flex flex-col items-center">
                      <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-2">
                        <span className="text-purple-600 font-bold text-xl">
                          A
                        </span>
                      </div>
                      <span className="text-sm text-gray-500 font-medium">
                        ADAPTIQ
                      </span>
                    </div>

                    {/* Animated Connection Line */}
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce"></div>
                      <div
                        className="w-3 h-3 bg-purple-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-3 h-3 bg-orange-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                      <div
                        className="w-3 h-3 bg-orange-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.3s" }}
                      ></div>
                    </div>

                    {/* Strava Icon */}
                    <div className="flex flex-col items-center">
                      <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center mb-2 p-3">
                        <img
                          src={stravaIcon}
                          alt="Strava"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-sm text-gray-500 font-medium">
                        Strava
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Steps */}
                <div className="space-y-4 mb-8">
                  <div className="flex items-center space-x-4">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                    <span className="text-gray-700 font-medium">
                      Authorization received
                    </span>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded-full animate-spin"></div>
                    </div>
                    <span className="text-gray-700 font-medium">
                      Syncing activity data...
                    </span>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                    </div>
                    <span className="text-gray-400">Finalizing setup</span>
                  </div>
                </div>

                {/* Info Message */}
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center mt-0.5">
                      <svg
                        className="w-4 h-4 text-purple-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-purple-800 font-semibold mb-1">
                        Secure Connection
                      </p>
                      <p className="text-purple-600 text-sm">
                        Your data is encrypted and will only be used to enhance
                        your training experience. We never share your personal
                        information with third parties.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center mt-8">
              <p className="text-gray-500">
                You'll be redirected automatically once the connection is
                complete
              </p>
            </div>
          </div>
        </div>
      </MainLayout>

      {/* Full Page Overlay to Prevent Interactions */}
      <div
        className="fixed inset-0 bg-transparent z-50 cursor-wait"
        style={{ pointerEvents: "all" }}
      ></div>
    </div>
  );
}
