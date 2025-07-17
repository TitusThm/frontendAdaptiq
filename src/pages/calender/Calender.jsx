import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  Calendar as CalendarIcon,
  Footprints,
  Bike,
  Waves,
  Layers,
  Moon,
  CheckCircle,
  X,
} from "lucide-react";
import { Dialog } from "../../components/ui/dialog";
import { DialogContent, DialogTitle, DialogHeader } from "../../components/ui/dialog";
import {
  getTrainingPlans,
  exportTrainingPlanICS,
  updateTrainingSession,
} from "../../services/trainingPlanService";
import { sendChatMessage } from "../../services/chatService";
import { getUser } from "../../api/user/user";
import { isPremiumUser, handlePremiumError } from "../../utils/premiumHelper";
import { formatSessionType, formatIntensity } from "../../utils/formatters";
import { updateNotificationSetting } from "../../api/user/user";
import { toast } from "sonner";
import { Checkbox } from "../../components/ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../components/ui/tooltip";
import { Label } from "../../components/ui/label";

export default function Calender() {
  const [input, setInput] = useState("");
  const [chatHistory, setChatHistory] = useState([
    {
      type: "ai",
      content:
        "Hi! I'm Q, your AI sports assistant. I can help you with training plans, cycling, running, swimming, and performance optimization. Ask me anything about your fitness journey!",
    },
  ]);
  const [loading, setLoading] = useState(false); // for chat
  const [date, setDate] = useState(new Date());
  const [trainingPlans, setTrainingPlans] = useState({});
  const [selectedSession, setSelectedSession] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [premiumModalTrigger, setPremiumModalTrigger] = useState("chat"); // 'chat' or 'export'
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user } = useAuth();
  const [hasActiveTrainingPlan, setHasActiveTrainingPlan] = useState(false);

  // Function to navigate to dashboard and show activity details
  const handleViewActivity = (activityId) => {
    navigate(`/dashboard?activity=${activityId}`);
  };
  // Fetch active training plan status
  useEffect(() => {
    const fetchActivePlan = async () => {
      try {
        if (!token) return;
        const plans = await getTrainingPlans(token);
        const now = new Date();
        now.setHours(23, 59, 59, 999);
        let latestPlanEndDate = null;
        const hasActivePlans = plans.some((plan) => {
          if (!plan.trainingSessions || plan.trainingSessions.length === 0) {
            return false;
          }
          const planEndDate = new Date(
            Math.max(
              ...plan.trainingSessions.map((session) =>
                new Date(session.scheduledDate).getTime()
              )
            )
          );
          if (!latestPlanEndDate || planEndDate > latestPlanEndDate) {
            latestPlanEndDate = planEndDate;
          }
          return planEndDate >= now;
        });
        setHasActiveTrainingPlan(hasActivePlans);
      } catch {
        setHasActiveTrainingPlan(false);
      }
    };
    if (user) fetchActivePlan();
  }, [user, token]);

  // Check if user is premium using helper utility
  const isPremium = isPremiumUser(userData);

  // Fetch user data to check subscription status
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const data = await getUser();
        setUserData(data);
        setNotificationEnabled(data.notifications);
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user]);

  // Check authentication
  useEffect(() => {
    console.log("Auth check - Token:", token ? "present" : "missing");
    console.log("Auth check - User:", user ? "present" : "missing");
    console.log(
      "Local Storage Token:",
      localStorage.getItem("authToken") ? "present" : "missing"
    );

    if (!token || !user) {
      console.log("Redirecting to login due to missing auth");
      navigate("/login");
      return;
    }
  }, [token, user, navigate]);

  // Fetch training plans function
  const fetchTrainingPlans = useCallback(async () => {
    try {
      if (!token || !user) {
        console.log("No token or user available, skipping fetch");
        return;
      }

      const plans = await getTrainingPlans(token);
      // Convert array of training plans to object indexed by date
      const plansObject = {};
      plans.forEach((plan) => {
        plan.trainingSessions.forEach((session) => {
          const localDate = new Date(session.scheduledDate);
          const dateStr = localDate.toLocaleDateString("en-CA");

          // Check if this session is on the goal's end date (race day)
          const isOnGoalEndDate =
            plan.goal &&
            plan.goal.endDate &&
            new Date(plan.goal.endDate).toLocaleDateString("en-CA") === dateStr;

          const isRaceDay = session.isRaceDay || isOnGoalEndDate;

          plansObject[dateStr] = {
            ...session, // Store the full session object!
            isRaceDay: isRaceDay, // Update the isRaceDay flag
            color: isRaceDay
              ? "bg-yellow-100 text-yellow-800 border-2 border-yellow-400"
              : getColorForType(session.type),
          };
        });

        // Race day detection is now handled automatically by checking goal end date
      });
      setTrainingPlans(plansObject);

      // Only add mock data if we successfully fetched and have no plans
      if (Object.keys(plansObject).length === 0) {
        console.log("No existing plans found, adding mock data...");
        // Optionally handle mock data
      }
    } catch (error) {
      console.error("Error fetching training plans:", error);
      console.error("Error response:", error.response);
      console.error("Request headers:", error.config?.headers);

      if (error.response?.status === 401) {
        const storedToken = localStorage.getItem("authToken");
        console.log(
          "401 error - Stored token:",
          storedToken ? storedToken.substring(0, 50) + "..." : "missing"
        );
        console.log(
          "401 error - Context token:",
          token ? token.substring(0, 50) + "..." : "missing"
        );

        if (!storedToken) {
          console.log("No token in localStorage, redirecting to login...");
          navigate("/login");
          return;
        }

        if (storedToken !== token) {
          console.log("Token mismatch detected, reloading page...");
          window.location.reload();
          return;
        }

        console.log("Token invalid, redirecting to login...");
        navigate("/login");
      }
    }
  }, [token, user, navigate]);

  // Initial fetch of training plans
  useEffect(() => {
    // Only fetch if we have authentication
    if (token && user) {
      console.log("Starting fetch with token:", token.substring(0, 50) + "...");
      fetchTrainingPlans();
    } else {
      console.log("Skipping fetch - no token or user");
    }
  }, [token, user, navigate, fetchTrainingPlans]);

  // Effect: Open session modal if session query param is present
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const sessionId = params.get("session");
    if (sessionId && trainingPlans && Object.values(trainingPlans).length > 0) {
      // Find the session by _id
      const session = Object.values(trainingPlans).find(
        (s) => s._id === sessionId
      );
      if (session) {
        setSelectedSession(session);
        setIsModalOpen(true);
      }
    }
  }, [location.search, trainingPlans]);

  const getColorForType = (type) => {
    switch (type) {
      case "RUNNING":
        return "bg-green-100 text-green-800";
      case "CYCLING":
        return "bg-blue-100 text-blue-800";
      case "SWIMMING":
        return "bg-purple-100 text-purple-800";
      case "MULTI_SPORT":
        return "bg-orange-100 text-orange-800";
      case "REST":
        return "bg-gray-100 text-gray-800";
      case "REST_DAY":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const getIconForType = (type) => {
    switch (type) {
      case "RUNNING":
        return <Footprints className="w-3 h-3" />;
      case "CYCLING":
        return <Bike className="w-3 h-3" />;
      case "SWIMMING":
        return <Waves className="w-3 h-3" />;
      case "MULTI_SPORT":
        return <Layers className="w-3 h-3" />;
      case "REST":
        return <Moon className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    // Check for premium access before sending message
    if (!isPremium) {
      setPremiumModalTrigger("chat");
      setShowPremiumModal(true);
      return;
    }

    try {
      setLoading(true);

      if (!token) {
        setChatHistory((prev) => [
          ...prev,
          {
            type: "error",
            content: "You must be logged in to use this feature",
          },
        ]);
        navigate("/login");
        return;
      }

      // Add user message to chat history
      setChatHistory((prev) => [...prev, { type: "user", content: input }]);

      const response = await sendChatMessage({ input, token });
      setChatHistory((prev) => [
        ...prev,
        { type: "ai", content: response.response },
      ]);
      setInput(""); // Clear input after successful send
    } catch (error) {
      console.error("Error sending message:", error);

      // Use helper function for standardized premium error handling
      const errorHandled = handlePremiumError(
        error,
        setShowPremiumModal,
        navigate,
        setChatHistory
      );

      if (!errorHandled) {
        // Handle all other errors with user-friendly messages
        const userMessage =
          error.userMessage ||
          error.message ||
          "Failed to send message. Please try again.";
        setChatHistory((prev) => [
          ...prev,
          { type: "error", content: userMessage },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle input key press
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      if (!isPremium) {
        setPremiumModalTrigger("chat");
        setShowPremiumModal(true);
      } else {
        sendMessage();
      }
    }
  };

  // Export ICS
  const handleExport = async () => {
    // Check for premium access before exporting
    if (!isPremium) {
      setPremiumModalTrigger("export");
      setShowPremiumModal(true);
      return;
    }

    try {
      const data = await exportTrainingPlanICS(token);
      const blob = new Blob([data], { type: "text/calendar" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "training-plan.ics");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error exporting .ics calendar:", error);
      setChatHistory((prev) => [
        ...prev,
        {
          type: "error",
          content: "Failed to export training calendar. Please try again.",
        },
      ]);
    }
  };

  // Notification state and handler
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [isUpdatingNotification, setIsUpdatingNotification] = useState(false);
  const handleNotificationChange = async (checked) => {
    if (isUpdatingNotification) return;
    if (!isPremium && hasActiveTrainingPlan) {
      setPremiumModalTrigger("notifications");
      setShowPremiumModal(true);
      return;
    }
    setIsUpdatingNotification(true);
    try {
      await updateNotificationSetting(checked);
      setNotificationEnabled(checked);
      toast.success("Notification settings updated");
    } catch {
      // Optionally show error
    } finally {
      setIsUpdatingNotification(false);
    }
  };

  /**
   * Marks session as skipped
   * - Sets session status to skipped (completed: false, skipped: true)
   * - Clears any linked activity
   * - Only works for sessions on or before today
   */
  const handleSkipSession = async (session) => {
    const dateStr = new Date(session.scheduledDate).toLocaleDateString("en-CA");

    try {
      await updateTrainingSession(token, session._id, {
        completed: false,
        skipped: true,
        activity: null, // Clear activity when marking as skipped
      });
      setTrainingPlans((prev) => {
        const updated = { ...prev };
        if (updated[dateStr]) {
          updated[dateStr] = {
            ...updated[dateStr],
            skipped: true,
            completed: false,
          };
        }
        return updated;
      });
    } catch (error) {
      alert(
        "Failed to update session: " +
          (error.response?.data?.error || error.message)
      );
    }
    setSelectedSession(null);
    setIsModalOpen(false);
  };

  /**
   * Marks session as completed
   * - Sets session status to completed (completed: true, skipped: false)
   * - Preserves any linked activity
   * - Only works for sessions on or before today
   */
  const handleCompleteSession = async (session) => {
    const dateStr = new Date(session.scheduledDate).toLocaleDateString("en-CA");

    try {
      await updateTrainingSession(token, session._id, {
        completed: true,
        skipped: false,
        activity: session.activity, // Preserve existing activity link
      });
      // Update frontend state
      setTrainingPlans((prev) => {
        const updated = { ...prev };
        if (updated[dateStr]) {
          updated[dateStr] = {
            ...updated[dateStr],
            completed: true,
            skipped: false,
          };
        }
        return updated;
      });
    } catch (error) {
      alert(
        "Failed to update session: " +
          (error.response?.data?.error || error.message)
      );
    }
    setSelectedSession(null);
    setIsModalOpen(false);
  };

  return (
    <>
      {/* Premium Required Modal - unified paywall for all premium features */}
      {showPremiumModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md mx-4 text-center">
            {/* Crown icon for premium branding */}
            <div className="flex justify-center mb-4">
              <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-full p-4">
                <Crown className="w-8 h-8 text-white" />
              </div>
            </div>
            {/* Dynamic title based on which feature triggered the modal */}
            <h3 className="text-2xl font-bold mb-4 text-gray-800">
              {premiumModalTrigger === "chat"
                ? "ASK Q"
                : premiumModalTrigger === "export"
                ? "Calendar Export"
                : premiumModalTrigger === "notifications"
                ? "Email Notifications"
                : "Premium Feature"}
            </h3>
            {/* Feature-specific messaging to explain what user is missing */}
            <p className="text-gray-600 mb-6">
              {premiumModalTrigger === "chat" ? (
                input.trim() ? (
                  <>
                    Great question! The AI Sports Assistant Q is available for
                    Premium users only. Upgrade now to get personalized answers
                    to "
                    <em>
                      {input.length > 50
                        ? input.substring(0, 50) + "..."
                        : input}
                    </em>
                    " and all your other fitness questions!
                  </>
                ) : (
                  <>
                    The AI Sports Assistant Q is available for Premium users
                    only. Upgrade now to get personalized training advice and
                    answers to all your fitness questions!
                  </>
                )
              ) : premiumModalTrigger === "export" ? (
                <>
                  Export your training plan as an ICS file to add it to your
                  personal calendar. This premium feature lets you keep all your
                  training sessions organized across all your devices!
                </>
              ) : premiumModalTrigger === "notifications" ? (
                <>
                  Enable email notifications to receive updates about your
                  training and achievements.
                </>
              ) : null}
            </p>
            <div className="flex gap-3 justify-center">
              <Button
                variant="outline"
                onClick={() => setShowPremiumModal(false)}
                className="px-6"
              >
                Cancel
              </Button>
              {/* Main CTA button - routes to premium page */}
              <Button
                onClick={() => {
                  setShowPremiumModal(false);
                  navigate("/premium");
                }}
                className="bg-purple-600 hover:bg-purple-700 px-6"
              >
                {premiumModalTrigger === "chat"
                  ? "Unlock AI Assistant"
                  : premiumModalTrigger === "export"
                  ? "Enable Calendar Export"
                  : premiumModalTrigger === "notifications"
                  ? "Enable Email Notifications"
                  : "Upgrade"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-1 gap-6 p-6 max-w-[2000px] mx-auto">
        {/* Left side - Chat Interface */}
        <div className="w-1/3 flex flex-col bg-white rounded-lg shadow-lg p-6 relative max-h-[80vh] min-h-[500px]">
          <h2 className="text-2xl font-bold mb-6 text-center">
            <span className="text-black">ASK </span>
            <span className="text-purple-600">Q</span>
          </h2>
          <div className="flex-1 overflow-y-auto space-y-4 min-h-0 pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            {chatHistory.map((message, index) => (
              <div
                key={index}
                className={`rounded-lg p-4 ${
                  message.type === "user"
                    ? "bg-purple-50 ml-8"
                    : message.type === "error"
                    ? "bg-red-50 text-red-800"
                    : "bg-gray-50 mr-8"
                }`}
              >
                <strong className="block mb-2 text-purple-600">
                  {message.type === "user"
                    ? "You"
                    : message.type === "error"
                    ? "Error"
                    : "Q"}
                  :
                </strong>
                <p className="whitespace-pre-wrap">
                  {typeof message.content === "object"
                    ? message.content.output_text ||
                      JSON.stringify(message.content, null, 2)
                    : message.content}
                </p>
              </div>
            ))}
            {/* Add some bottom padding to ensure last message isn't hidden behind input */}
            <div className="h-4"></div>
          </div>

          {/* Sticky input at bottom */}
          <div className="mt-4 flex gap-4 relative bg-white border-t pt-4">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1"
              placeholder="Ask about your training plan..."
              onKeyPress={handleKeyPress}
            />
            <div className="relative">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={() =>
                        isPremium
                          ? sendMessage()
                          : (setPremiumModalTrigger("chat"),
                            setShowPremiumModal(true))
                      }
                      disabled={loading || (isPremium && !input.trim())}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      {loading ? "Sending..." : "Ask"}
                    </Button>
                  </TooltipTrigger>
                  {!isPremium && (
                    <TooltipContent side="top" align="center">
                      Premium feature - Click to upgrade!
                    </TooltipContent>
                  )}
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>

        {/* Right side - Calendar View */}
        <div className="flex-1 bg-white rounded-lg shadow-lg p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Training Calendar</h2>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-full border-none"
                onClick={() =>
                  setDate(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1)
                  )
                }
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>
              <span className="text-lg font-medium">
                {date.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-full border-none"
                onClick={() =>
                  setDate(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1)
                  )
                }
              >
                <ChevronRight className="h-6 w-6" />
              </Button>
            </div>
          </div>

          <div className="calendar-wrapper">
            <div>
              <div className="grid grid-cols-7 gap-2 md:gap-4 mb-2 md:mb-4">
                {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
                  <div
                    key={day}
                    className="text-center font-medium text-gray-500 text-sm md:text-base"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2 md:gap-4">
                {Array.from({ length: 42 }, (_, i) => {
                  // Get the first day of the current month
                  const firstDayOfMonth = new Date(
                    date.getFullYear(),
                    date.getMonth(),
                    1
                  );
                  // Calculate the day offset to start the calendar grid (Monday = 0)
                  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
                  // Calculate the actual date for this grid position
                  const d = new Date(
                    date.getFullYear(),
                    date.getMonth(),
                    i - startOffset + 1
                  );
                  const dateStr = d.toLocaleDateString("en-CA"); // Use consistent date formatting
                  const isCurrentMonth = d.getMonth() === date.getMonth();
                  const isSelected = d.toDateString() === date.toDateString();
                  const isToday =
                    d.toDateString() === new Date().toDateString();
                  const hasTraining = dateStr in trainingPlans;

                  return (
                    <div
                      key={i}
                      className={`
                                                h-16 md:h-20 p-1 md:p-2 rounded-lg relative cursor-pointer break-words
                                                ${
                                                  !isCurrentMonth
                                                    ? "!text-gray-400"
                                                    : ""
                                                } 
                                                ${
                                                  isSelected
                                                    ? "ring-2 ring-purple-600"
                                                    : ""
                                                }
                                                ${
                                                  isToday
                                                    ? "ring-2 ring-red-400"
                                                    : ""
                                                }
                                                ${
                                                  hasTraining
                                                    ? trainingPlans[dateStr]
                                                        .isRaceDay
                                                      ? "bg-yellow-100 text-yellow-800 border-2 border-yellow-400 shadow-lg"
                                                      : trainingPlans[dateStr]
                                                          .color
                                                    : "hover:bg-gray-50"
                                                }
                                            `}
                      onClick={() => {
                        if (hasTraining) {
                          const session = {
                            ...trainingPlans[dateStr],
                            scheduledDate: d.toISOString(),
                          };
                          setSelectedSession(session);
                          setIsModalOpen(true);
                        } else {
                          setDate(new Date(d));
                        }
                      }}
                    >
                      <div className="absolute top-1 md:top-2 left-1 md:left-2 right-1 md:right-2 flex justify-between items-center">
                        <span className="font-medium text-sm md:text-base">
                          {d.getDate()}
                        </span>
                        {hasTraining &&
                          (trainingPlans[dateStr].isRaceDay ? (
                            <Crown className="w-3 h-3 text-yellow-600" />
                          ) : (
                            getIconForType(trainingPlans[dateStr].type)
                          ))}
                      </div>
                      {hasTraining && (
                        <div
                          className={`mt-5 md:mt-6 text-[10px] md:text-sm line-clamp-2 ${
                            trainingPlans[dateStr].isRaceDay ? "font-bold" : ""
                          }`}
                          title={
                            trainingPlans[dateStr].title ||
                            formatSessionType(trainingPlans[dateStr].type)
                          }
                        >
                          {trainingPlans[dateStr].title ||
                            formatSessionType(trainingPlans[dateStr].type)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4 mt-6 pt-4 border-t">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="notif-checkbox"
                      checked={notificationEnabled}
                      onCheckedChange={handleNotificationChange}
                      disabled={isUpdatingNotification}
                    />
                    <Label
                      htmlFor="notif-checkbox"
                      className="text-sm text-gray-700 select-none cursor-pointer"
                    >
                      Email Notifications
                    </Label>
                  </div>
                </TooltipTrigger>
                {!isPremium && hasActiveTrainingPlan && (
                  <TooltipContent side="bottom" align="center">
                    <div className="flex items-center">
                      <Crown className="w-3 h-3 inline mr-1" />
                      Premium feature - Click to upgrade!
                    </div>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
            {/* Export Button */}
            <div className="relative group">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      onClick={handleExport}
                      className="flex items-center gap-2"
                    >
                      <CalendarIcon className="w-4 h-4" />
                      Export
                    </Button>
                  </TooltipTrigger>
                  {!isPremium && (
                    <TooltipContent side="bottom" align="center">
                      <div className="flex items-center">
                        <Crown className="w-3 h-3 inline mr-1" />
                        Premium feature - Click to upgrade!
                      </div>
                    </TooltipContent>
                  )}
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>

        <TrainingSessionModal
          session={selectedSession}
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSkip={handleSkipSession}
          onComplete={handleCompleteSession}
          onViewActivity={handleViewActivity}
        />
      </div>
    </>
  );
}

/**
 * Training Session Modal Component
 *
 * Displays session details and provides action buttons for status management:
 * - FUTURE SESSIONS: Both buttons disabled (view-only)
 * - TODAY/PAST SESSIONS:
 *   • Planned status: Both buttons available
 *   • Completed status: "Done" button greyed out, "Skip" button available
 *   • Skipped status: "Skip" button greyed out, "Done" button available
 * - RACE DAYS: No action buttons (special events)
 *
 * Users can change status by clicking the opposite action button.
 */
function TrainingSessionModal({ session, open, onClose, onSkip, onComplete, onViewActivity }) {
  const navigate = useNavigate();
  if (!session) return null;

  // Check if the session is in the future (after today)
  const sessionDate = new Date(session.scheduledDate);
  const today = new Date();
  // Set today to start of day for accurate comparison
  today.setHours(0, 0, 0, 0);
  sessionDate.setHours(0, 0, 0, 0);

  const isFutureSession = sessionDate > today;
  const isRaceDay = session.isRaceDay;

  // Get sport configuration for consistent styling
  const getSessionConfig = (type, isRaceDay) => {
    if (isRaceDay) {
      return {
        icon: Crown,
        gradient: "from-yellow-400 to-yellow-600",
        textColor: "text-yellow-700",
        borderColor: "border-yellow-200",
      };
    }
    
    switch (type) {
      case "RUNNING":
        return {
          icon: Footprints,
          gradient: "from-green-400 to-emerald-600",
          textColor: "text-green-700",
          borderColor: "border-green-200",
        };
      case "CYCLING":
        return {
          icon: Bike,
          gradient: "from-blue-400 to-cyan-600",
          textColor: "text-blue-700",
          borderColor: "border-blue-200",
        };
      case "SWIMMING":
        return {
          icon: Waves,
          gradient: "from-purple-400 to-violet-600",
          textColor: "text-purple-700",
          borderColor: "border-purple-200",
        };
      case "MULTI_SPORT":
        return {
          icon: Layers,
          gradient: "from-orange-400 to-amber-600",
          textColor: "text-orange-700",
          borderColor: "border-orange-200",
        };
      case "REST":
        return {
          icon: Moon,
          gradient: "from-gray-400 to-slate-600",
          textColor: "text-gray-700",
          borderColor: "border-gray-200",
        };
      default:
        return {
          icon: CalendarIcon,
          gradient: "from-purple-400 to-purple-600",
          textColor: "text-purple-700",
          borderColor: "border-purple-200",
        };
    }
  };

  const sessionConfig = getSessionConfig(session.type, isRaceDay);
  const SessionIcon = sessionConfig.icon;

  // Helper to format pace based on session type
  const formatPlannedPace = (type, duration, distance) => {
    if (!duration || !distance) return '—';
    if (type === 'RUNNING') {
      // min/km as M:SS
      const total = duration / distance;
      const min = Math.floor(total);
      const sec = Math.round((total - min) * 60);
      return `${min}:${sec.toString().padStart(2, '0')} min/km`;
    } else if (type === 'CYCLING') {
      // km/h
      return `${((distance / duration) * 60).toFixed(2)} km/h`;
    } else if (type === 'SWIMMING') {
      // min/100m as M:SS
      const total = duration / (distance * 10);
      const min = Math.floor(total);
      const sec = Math.round((total - min) * 60);
      return `${min}:${sec.toString().padStart(2, '0')} min/100m`;
    } else {
      return '—';
    }
  };

const handleEventCompletion = () => {
    // Clear any existing questionnaire answers to ensure fresh start
    sessionStorage.removeItem("questionnaireAnswers");
    onComplete(session)

    // Premium users can always update answers
    navigate("/questionnaire");
    return;

}

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-3 pb-6">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-full bg-gradient-to-br ${sessionConfig.gradient} shadow-lg`}
            >
              <SessionIcon className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                {isRaceDay ? "🏆 Race Day Event" : (session.title || formatSessionType(session.type))}
              </DialogTitle>
              <p className="text-sm text-gray-600 mt-1">
                {(() => {
                  const date = new Date(session.scheduledDate);
                  const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
                  const dayMonthYear = date.toLocaleDateString("en-GB", { 
                    day: "numeric", 
                    month: "short", 
                    year: "numeric" 
                  });
                  return `${weekday}, ${dayMonthYear}`;
                })()}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Main Details Grid */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Distance</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">
                {session.distance ? `${session.distance} km` : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Duration</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">
                {session.duration ? `${session.duration} min` : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Pace</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">
                {formatPlannedPace(session.type, session.duration, session.distance)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Intensity</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">
                {session.intensity ? formatIntensity(session.intensity) : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Status</p>
              <p className="text-sm font-semibold mt-1">
                {session.skipped ? (
                  <span className="text-red-600">Skipped</span>
                ) : session.completed ? (
                  <span className="text-green-600">Completed</span>
                ) : (
                  <span className="text-yellow-600">Planned</span>
                )}
              </p>
            </div>
            <div></div>
          </div>

          {/* Description */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Description</p>
            <p className="text-sm text-gray-700 mt-1 leading-relaxed">
              {session.description || "No description provided."}
            </p>
          </div>

          {/* Linked Activity */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Linked Activity</p>
            <div className="text-sm text-gray-700 mt-1">
              {session.activity ? (
                <button 
                  onClick={() => onViewActivity(session.activity)}
                  className="text-purple-600 font-medium hover:text-purple-800 hover:underline cursor-pointer"
                >
                  View linked activity →
                </button>
              ) : (
                <span className="text-gray-500">No activity linked</span>
              )}
            </div>
          </div>

          {/* Show message for race day events */}
          {isRaceDay && isFutureSession && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Crown className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-yellow-800 text-sm font-medium leading-relaxed">
                    This is your race day! This special event cannot be marked as
                    completed or skipped through the calendar. Good luck with your{" "}
                    {session.title?.toLowerCase().replace("race day - ", "") ||
                      "event"}
                    !
                  </p>
                  <Button
                variant="outline"
                onClick={() => handleEventCompletion()}
                disabled={isFutureSession}
                className={`flex-1 mt-2 flex items-center justify-center gap-2 font-semibold transition-all duration-150 ${
                  isFutureSession || session.completed
                    ? "bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed opacity-70 hover:bg-gray-200"
                    : "border-green-600 text-green-700 hover:bg-green-600 hover:text-white hover:shadow-lg"
                }`}
                title={
                  !isFutureSession
                    ? "You can only finish your event as done on or after the scheduled date."
                    : session.completed
                    ? 'Session already completed. Use "Skip" to change status.'
                    : "Mark as done"
                }
              >
                <CheckCircle className="w-4 h-4" />
                Done
              </Button>
                </div>
              </div>
            </div>
          )}

          {isRaceDay && !isFutureSession && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Crown className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-yellow-800 text-sm font-medium leading-relaxed">
                    This is your race day! This special event cannot be marked as
                    completed or skipped through the calendar. Good luck with your{" "}
                    {session.title?.toLowerCase().replace("race day - ", "") ||
                      "event"}
                    !
                  </p>
                  <Button
                variant="outline"
                onClick={() => handleEventCompletion()}
                disabled={!isFutureSession}
                className={`flex-1 mt-2 flex items-center justify-center gap-2 font-semibold transition-all duration-150 ${
                  isFutureSession || session.completed
                    ? "bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed opacity-70 hover:bg-gray-200"
                    : "border-green-600 text-green-700 hover:bg-green-600 hover:text-white hover:shadow-lg"
                }`}
                title={
                  !isFutureSession
                    ? "You can only finish your event as done on or after the scheduled date."
                    : session.completed
                    ? 'Session already completed. Use "Skip" to change status.'
                    : "Mark as done"
                }
              >
                <CheckCircle className="w-4 h-4" />
                Done
              </Button>
                </div>
              </div>
            </div>
          )}

          {/* Show message for future sessions */}
          {isFutureSession && !isRaceDay && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <svg
                  className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <p className="text-blue-800 text-sm font-medium leading-relaxed">
                    This is a future training session. You can only mark sessions
                    as completed or skipped on or after their scheduled date.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Only show action buttons for non-race day events */}
          {!isRaceDay && (
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => onSkip(session)}
                disabled={isFutureSession || session.skipped}
                className={`flex-1 flex items-center justify-center gap-2 font-semibold transition-all duration-150 ${
                  isFutureSession || session.skipped
                    ? "bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed opacity-70 hover:bg-gray-200"
                    : "border-red-600 text-red-700 hover:bg-red-600 hover:text-white hover:shadow-lg"
                }`}
                title={
                  isFutureSession
                    ? "You can only mark this session as skipped on or after the scheduled date."
                    : session.skipped
                    ? 'Session already skipped. Use "Done" to change status.'
                    : "Mark as skipped"
                }
              >
                <X className="w-4 h-4" />
                Skip
              </Button>
              <Button
                variant="outline"
                onClick={() => onComplete(session)}
                disabled={isFutureSession || session.completed}
                className={`flex-1 flex items-center justify-center gap-2 font-semibold transition-all duration-150 ${
                  isFutureSession || session.completed
                    ? "bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed opacity-70 hover:bg-gray-200"
                    : "border-green-600 text-green-700 hover:bg-green-600 hover:text-white hover:shadow-lg"
                }`}
                title={
                  isFutureSession
                    ? "You can only mark this session as done on or after the scheduled date."
                    : session.completed
                    ? 'Session already completed. Use "Skip" to change status.'
                    : "Mark as done"
                }
              >
                <CheckCircle className="w-4 h-4" />
                Done
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
