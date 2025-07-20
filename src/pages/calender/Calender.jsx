import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  getTrainingPlans,
  updateTrainingSession,
  exportTrainingPlanICS,
} from "../../api/trainingsplan/trainingPlan";
import { getUser, updateNotificationSetting } from "../../api/user/user";
import { isPremiumUser } from "../../utils/premiumHelper";
import { toast } from "sonner";
import { Button } from "../../components/ui/button";
import { Checkbox } from "../../components/ui/checkbox";
import { Label } from "../../components/ui/label";
import { Crown, Calendar as CalendarIcon } from "lucide-react";
import CalendarHeader from "../../components/calendar/CalendarHeader";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../components/ui/tooltip";

import ChatInterface from "../../components/calendar/ChatInterface";
import PremiumModal from "../../components/shared/PremiumModal";
import CalendarGrid from "../../components/calendar/CalendarGrid";
import TrainingSessionModal from "../../components/calendar/TrainingSessionModal";
import TrainingPlanCompletionModal from "../../components/dashboard/TrainingPlanCompletionModal";

export default function Calender() {
  const [date, setDate] = useState(new Date());
  const [trainingPlans, setTrainingPlans] = useState({});
  const [selectedSession, setSelectedSession] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [premiumModalTrigger, setPremiumModalTrigger] = useState("chat");
  const [chatInput, setChatInput] = useState("");
  const [hasActiveTrainingPlan, setHasActiveTrainingPlan] = useState(false);
  const [isUpdatingSession, setIsUpdatingSession] = useState(false);
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isUpdatingNotification, setIsUpdatingNotification] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [goalType, setGoalType] = useState("Training Plan");
  
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user } = useAuth();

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
    if (!token || !user) {
      navigate("/login");
      return;
    }
  }, [token, user, navigate]);

  // Helper functions for cleaner code
  const getDateKey = (date) => new Date(date).toLocaleDateString("en-CA");

  const checkRaceDay = (session, plan) => {
    if (session.isRaceDay) return true;
    if (!plan.goal?.endDate) return false;
    return getDateKey(session.scheduledDate) === getDateKey(plan.goal.endDate);
  };

  // Fetch training plans function
  const fetchTrainingPlans = useCallback(async () => {
    try {
      if (!token || !user) {
        return;
      }
      const plans = await getTrainingPlans(token);

      // Set active training plan status based on whether we have plans
      setHasActiveTrainingPlan(plans && plans.length > 0);

      if (!plans || plans.length === 0) {
        setTrainingPlans({});
        return;
      }

      const plan = plans[0];
      const plansObject = {};
      // Convert training sessions to object indexed by date
      plan.trainingSessions.forEach((session) => {
        const dateStr = getDateKey(session.scheduledDate);
        plansObject[dateStr] = {
          ...session,
          isRaceDay: checkRaceDay(session, plan),
        };
      });
      setTrainingPlans(plansObject);
    } catch (error) {
      console.error("Error fetching training plans:", error);
      setHasActiveTrainingPlan(false);
    }
  }, [token, user]);

  // Initial fetch of training plans
  useEffect(() => {
    if (token && user) {
      fetchTrainingPlans();
    }
  }, [token, user, fetchTrainingPlans]);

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

  // Premium modal handlers
  const handlePremiumModalOpen = (trigger, input = "") => {
    setPremiumModalTrigger(trigger);
    setChatInput(input);
    setShowPremiumModal(true);
  };

  const handlePremiumModalClose = () => {
    setShowPremiumModal(false);
    setChatInput("");
  };

  // Session handlers
  const handleSessionClick = (session) => {
    setSelectedSession(session);
    setIsModalOpen(true);
  };

  // Function to navigate to dashboard and show activity details
  const handleViewActivity = (activityId) => {
    navigate(`/dashboard?activity=${activityId}`);
  };

  //function for handling session skipping
  const handleSkipSession = async (session) => {
    const dateStr = getDateKey(session.scheduledDate);

    try {
      setIsUpdatingSession(true);
      await updateTrainingSession(token, session._id, {
        completed: false,
        skipped: true,
        activity: null,
      });
      setTrainingPlans((prev) => {
        const updated = { ...prev };
        if (updated[dateStr]) {
          updated[dateStr] = {
            ...updated[dateStr],
            skipped: true,
            completed: false,
            activity: null,
          };
        }
        return updated;
      });
      toast.success("Session marked as skipped");
      setSelectedSession(null);
      setIsModalOpen(false);
    } catch (error) {
      toast.error(
        "Failed to update session: " +
          (error.response?.data?.error || error.message)
      );
    } finally {
      setIsUpdatingSession(false);
    }
  };

  //function for handling session completion
  const handleCompleteSession = async (session) => {
    const dateStr = getDateKey(session.scheduledDate);

    try {
      setIsUpdatingSession(true);
      const response = await updateTrainingSession(token, session._id, {
        completed: true,
        skipped: false,
        activity: session.activity,
      });
      
      // Check if training plan was completed
      if (response.trainingPlanCompleted) {
        // Get goal type from training plan data if available
        const planData = Object.values(trainingPlans).find(plan => plan._id === session.trainingPlan);
        const goalTypeFromPlan = planData?.goal?.type || "Training Plan";
        setGoalType(goalTypeFromPlan);
        setShowCompletionModal(true);
      }
      
      setTrainingPlans((prev) => {
        const updated = { ...prev };
        if (updated[dateStr]) {
          updated[dateStr] = {
            ...updated[dateStr],
            completed: true,
            skipped: false,
            activity: session.activity,
          };
        }
        return updated;
      });
      toast.success("Session marked as completed");
      setSelectedSession(null);
      setIsModalOpen(false);
    } catch (error) {
      toast.error(
        "Failed to update session: " +
          (error.response?.data?.error || error.message)
      );
    } finally {
      setIsUpdatingSession(false);
    }
  };

  // Export handler
  const handleExport = async () => {
    // Check for premium access before exporting
    if (!isPremium) {
      handlePremiumModalOpen("export");
      return;
    }

    try {
      setIsExporting(true);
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
      toast.success("Training calendar exported successfully!");
    } catch (error) {
      console.error("Error exporting training calendar:", error);
      toast.error("Failed to export training calendar. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  // Notification handler
  const handleNotificationChange = async (checked) => {
    if (isUpdatingNotification) return;
    if (!isPremium && hasActiveTrainingPlan) {
      handlePremiumModalOpen("notifications");
      return;
    }

    setIsUpdatingNotification(true);
    try {
      await updateNotificationSetting(checked);
      setNotificationEnabled(checked);
      toast.success("Notification settings updated");
    } catch {
      toast.error("Failed to update notification settings. Please try again.");
    } finally {
      setIsUpdatingNotification(false);
    }
  };

  return (
    <>
      {/* Premium Modal */}
      <PremiumModal
        isOpen={showPremiumModal}
        onClose={handlePremiumModalClose}
        trigger={premiumModalTrigger}
        input={chatInput}
      />

      {/* Training Plan Completion Modal */}
      <TrainingPlanCompletionModal
        isOpen={showCompletionModal}
        onClose={() => setShowCompletionModal(false)}
        goalType={goalType}
      />

      <div className="flex flex-1 gap-6 p-6 max-w-[2000px] mx-auto">
        {/* Left side - Chat Interface */}
        <ChatInterface
          token={token}
          isPremium={isPremium}
          onPremiumModalOpen={handlePremiumModalOpen}
        />

        {/* Right side - Calendar View */}
        <div className="flex-1 bg-white rounded-lg shadow-lg p-6 flex flex-col">
          <CalendarHeader date={date} setDate={setDate} />

          <CalendarGrid
            date={date}
            setDate={setDate}
            trainingPlans={trainingPlans}
            onSessionClick={handleSessionClick}
          />

          {/* Controls below calendar */}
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
                      disabled={isExporting}
                      className="flex items-center gap-2"
                    >
                      {isExporting ? (
                        <>
                          <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Exporting...
                        </>
                      ) : (
                        <>
                          <CalendarIcon className="w-4 h-4" />
                          Export
                        </>
                      )}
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

        {/* Training Session Modal */}
        <TrainingSessionModal
          session={selectedSession}
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSkip={handleSkipSession}
          onComplete={handleCompleteSession}
          onViewActivity={handleViewActivity}
          isUpdatingSession={isUpdatingSession}
        />
      </div>
    </>
  );
}