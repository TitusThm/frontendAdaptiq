import { Card, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Plus } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { ActivityForm } from "@/components/dashboard/ActivityForm";
import { ActivityDetails } from "@/components/dashboard/ActivityDetails";
import { getUserActivities, deleteActivity } from "../../api/activity/activity";
import { useAuth } from "../../contexts/AuthContext";
import {
  getNextTrainingSession,
  getTrainingPlans,
  markSessionAsCompleted,
} from "../../api/trainingsplan/trainingPlan";
import { useNavigate, useSearchParams } from "react-router-dom";
import { TrainingPlanLoader } from "@/components/dashboard/TrainingPlanLoader";
import connectWithStrava from "../../assets/btn_strava_connect_with_orange.svg";
import { getUser } from "../../api/user/user";

import ActivityCard from "@/components/dashboard/ActivityCard";
import CurrentGoalCard from "@/components/dashboard/CurrentGoalCard";
import TrainingOverview from "@/components/dashboard/TrainingOverview";
import NextTrainingSession from "@/components/dashboard/NextTrainingSession";
import SessionsToConfirm from "@/components/dashboard/SessionsToConfirm";
import TrainingPlanCompletionModal from "@/components/dashboard/TrainingPlanCompletionModal";


// Helper Functions
/**
 * Calculate workout streak (consecutive completed sessions without missing any)
 *
 * Streak Logic:
 * 1. Only count consecutive completed sessions from past days
 * 2. Add today's completed sessions to the streak count
 * 3. Don't let today's incomplete sessions break an existing streak
 * 4. Only sessions from previous days can break a streak if missed
 */
const calculateWorkoutStreak = (trainingSessions) => {
  if (!trainingSessions || trainingSessions.length === 0) {
    return { streak: 0, message: "No training sessions scheduled yet" };
  }

  // Sort sessions by scheduled date (most recent first)
  const sortedSessions = [...trainingSessions]
    .filter((session) => session.scheduledDate) // Only sessions with dates
    .sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate));

  let streak = 0;
  let message = "";
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset time for date comparison

  // Separate today's sessions from past sessions to handle them differently
  // Past sessions: Can break streak if missed, always count if completed
  // Today's sessions: Completed ones count toward streak, incomplete ones don't break it
  const pastSessions = sortedSessions.filter((session) => {
    const sessionDate = new Date(session.scheduledDate);
    sessionDate.setHours(0, 0, 0, 0);
    return sessionDate < today;
  });

  const todaySessions = sortedSessions.filter((session) => {
    const sessionDate = new Date(session.scheduledDate);
    sessionDate.setHours(0, 0, 0, 0);
    return sessionDate.getTime() === today.getTime();
  });

  if (pastSessions.length === 0 && todaySessions.length === 0) {
    return { streak: 0, message: "Your training plan starts soon!" };
  }

  // Calculate base streak from past sessions only
  // This ensures today's incomplete sessions don't break an existing streak
  let missedWorkoutInfo = null;
  for (const session of pastSessions) {
    const sessionDate = new Date(session.scheduledDate);
    sessionDate.setHours(0, 0, 0, 0);

    if (session.completed) {
      streak++;
    } else {
      // Found a missed session - this breaks the streak
      // Store info about the most recent missed session for user feedback
      if (!missedWorkoutInfo) {
        const dayName = sessionDate.toLocaleDateString("en-US", {
          weekday: "long",
        });
        const dateString = sessionDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        missedWorkoutInfo = `You missed a workout on ${dayName}, ${dateString}`;
      }
      break; // Stop counting - streak is broken
    }
  }

  // Add today's completed sessions to the streak
  // This allows users to see their streak grow in real-time as they complete today's workouts
  const todayCompletedSessions = todaySessions.filter(
    (session) => session.completed
  );
  streak += todayCompletedSessions.length;

  // Check if there's a session scheduled for today that's not completed
  const todayIncompleteSession = todaySessions.find(
    (session) => !session.completed
  );

  // Generate appropriate message based on current streak status and today's sessions
  if (streak > 0) {
    // User has an active streak, show motivating messages
    if (todayIncompleteSession) {
      // There's still a workout left today - encourage them to maintain streak
      message = "Complete your workout today to keep the streak going!";
    } else if (streak === 1) {
      message = "Great start! Keep it going!";
    } else if (streak < 5) {
      message = "Building momentum!";
    } else if (streak < 10) {
      message = "You're on fire!";
    } else {
      message = "Incredible consistency!";
    }
  } else if (streak === 0) {
    // No current streak - determine why and provide appropriate guidance
    if (todayIncompleteSession) {
      message = "Complete today's workout to start your streak!";
    } else if (missedWorkoutInfo) {
      // They missed a recent workout - show which one
      message = missedWorkoutInfo;
    } else {
      message = "Complete your first workout to start your streak!";
    }
  }

  return { streak, message };
};

/**
 * Get start and end of current week (Monday to Sunday)
 */
const getWeekRange = () => {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = (day === 0 ? -6 : 1) - day; // Sunday is 0
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() + diffToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return { start: monday, end: sunday };
};

export default function Dashboard() {
  // --- State declarations ---
  const [nextSession, setNextSession] = useState(null);
  const [isNextSessionLoading, setIsNextSessionLoading] = useState(false);
  const [nextSessionError, setNextSessionError] = useState(null);
  const [trainingPlan, setTrainingPlan] = useState(null);
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [goal, setGoal] = useState(null);
  const [goalProgress, setGoalProgress] = useState(0);
  const [daysLeft, setDaysLeft] = useState(null);
  const [weekDistance, setWeekDistance] = useState(0);
  const [workoutStreak, setWorkoutStreak] = useState(0);
  const [streakMessage, setStreakMessage] = useState("");
  const navigate = useNavigate();
  const [editActivity, setEditActivity] = useState(null);
  const [detailActivity, setDetailActivity] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [isPlanCreating, setIsPlanCreating] = useState(false);
  const [userData, setUserData] = useState(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);

  // Auth context
  const { token } = useAuth();

  const fetchActivities = async () => {
    try {
      const data = await getUserActivities();
      setActivities(data);
    } catch (error) {
      console.error("Failed to fetch activities:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserData = async () => {
    try {
      const data = await getUser();
      setUserData(data);
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    }
  };

  const fetchNextSession = useCallback(async () => {
    if (!token) return;
    setIsNextSessionLoading(true);
    setNextSessionError(null);
    try {
      const session = await getNextTrainingSession(token);
      setNextSession(session);
    } catch (error) {
      setNextSessionError(
        error.response?.data?.error || "Failed to fetch next session"
      );
      setNextSession(null);
    } finally {
      setIsNextSessionLoading(false);
    }
  }, [token]);

  const fetchTrainingPlan = useCallback(async () => {
    if (!token) return;
    try {
      const plans = await getTrainingPlans(token);
      if (plans && plans.length > 0) {
        setTrainingPlan(plans[0]);
        setGoal(plans[0].goal);
        // Calculate progress
        if (plans[0].goal && plans[0].trainingSessions) {
          let progress = 0;
          if (plans[0].goal.type === "DISTANCE") {
            // Sum completed session distances
            const completedDistance = plans[0].trainingSessions
              .filter((s) => s.completed)
              .reduce((sum, s) => sum + (s.distance || 0), 0);
            progress = (completedDistance / plans[0].goal.targetValue) * 100;
          } else if (plans[0].goal.type === "SESSION") {
            // Count completed sessions
            const completedSessions = plans[0].trainingSessions.filter(
              (s) => s.completed
            ).length;
            progress = (completedSessions / plans[0].goal.targetValue) * 100;
          } else if (plans[0].goal.type === "DURATION") {
            // Sum completed session durations
            const completedDuration = plans[0].trainingSessions
              .filter((s) => s.completed)
              .reduce((sum, s) => sum + (s.duration || 0), 0);
            progress = (completedDuration / plans[0].goal.targetValue) * 100;
          }
          setGoalProgress(Math.min(progress, 100));
        }
        // Calculate days left
        if (plans[0].goal && plans[0].goal.endDate) {
          const today = new Date();
          const end = new Date(plans[0].goal.endDate);
          const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
          setDaysLeft(diff > 0 ? diff : 0);
        }
        // Calculate workout streak
        if (plans[0].trainingSessions) {
          const streakData = calculateWorkoutStreak(plans[0].trainingSessions);
          setWorkoutStreak(streakData.streak);
          setStreakMessage(streakData.message);
        }
      }
    } catch (error) {
      console.error("Failed to fetch training plan:", error);
      setTrainingPlan(null);
      setGoal(null);
      setGoalProgress(0);
      setDaysLeft(null);
      setWorkoutStreak(0);
      setStreakMessage("");
    }
  }, [token]);

  // Calculate total distance for this week from activities
  useEffect(() => {
    if (!activities || activities.length === 0) {
      setWeekDistance(0);
      return;
    }
    const { start, end } = getWeekRange();
    const total = activities
      .filter((a) => {
        const d = new Date(a.startTime);
        return d >= start && d <= end;
      })
      .reduce((sum, a) => sum + (a.distance || 0), 0);
    setWeekDistance((total / 1000).toFixed(2).replace(".", ",")); // One decimal, comma as separator
  }, [activities]);

  useEffect(() => {
    fetchActivities();
    fetchNextSession();
    fetchTrainingPlan();
    fetchUserData();
    // eslint-disable-next-line
  }, [token]);

  // Handle opening activity details from URL parameter
  useEffect(() => {
    const activityId = searchParams.get("activity");
    if (activityId && activities.length > 0) {
      const activity = activities.find((a) => a._id === activityId);
      if (activity) {
        setDetailActivity(activity);
        // Clean up the URL parameter
        setSearchParams({});
      }
    }
  }, [activities, searchParams, setSearchParams]);

  // Handle training plan creation from questionnaire
  useEffect(() => {
    const creating = searchParams.get("creating");

    if (creating === "true") {
      setIsPlanCreating(true);

      // Check for hideLoadingScreen flag every 100ms
      const checkForHideFlag = () => {
        const shouldHide = sessionStorage.getItem("hideLoadingScreen");
        if (shouldHide === "true") {
          setIsPlanCreating(false);
          sessionStorage.removeItem("hideLoadingScreen");
          // Remove the parameter from URL now that we're done
          setSearchParams({});
          fetchTrainingPlan();
          fetchNextSession();
        }
      };

      // Check every 100ms for the hide flag
      const hideInterval = setInterval(checkForHideFlag, 100);

      return () => {
        clearInterval(hideInterval);
      };
    }
  }, [
    searchParams,
    fetchTrainingPlan,
    fetchNextSession,
    setIsPlanCreating,
    setSearchParams,
  ]);

  /**
   * Marks a training session as completed (sets completed: true).
   * Sends a PUT request to the backend and refreshes the dashboard state.
   * @param {Object} session - The training session object to complete
   */
  const handleCompleteSession = async (session) => {
    if (!session) return; // Guard: no session provided
    try {
      // Send update to backend to mark session as completed
      const res = await fetch(`http://localhost:3000/api/training-sessions/${session._id}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          credentials: 'include', // Send cookies if needed
          body: JSON.stringify({ completed: true })
        }
      );
      if (!res.ok) throw new Error('Failed to update session');
      
      const updatedSession = await res.json();
      
      // Check if training plan was completed
      if (updatedSession.trainingPlanCompleted) {
        setShowCompletionModal(true);
      }
      
      // Refresh next session and plan to reflect changes
      if (res.trainingPlan) {
        toast.success("Training plan finished! Create a new one!", {
          action: {
            label: "Create new plan",
            onClick: () => {
              navigate("/questionnaire");
            },
          },
        });
      }
      fetchNextSession();
      fetchTrainingPlan();
    } catch (error) {
      alert("Failed to update session: " + error.message);
    }
  };

  // Handler for deleting an activity
  const handleDeleteActivity = async (activityId) => {
    if (!window.confirm("Are you sure you want to delete this activity?"))
      return;
    try {
      await deleteActivity(activityId);
      fetchActivities();
    } catch (error) {
      alert("Failed to delete activity: " + error.message);
    }
  };

  return (
    <>
      <div className="container mx-auto p-4 sm:p-6 max-w-7xl pb-16 sm:pb-12">
        {/* Training Plan Creation Loading Overlay */}
        {isPlanCreating && <TrainingPlanLoader />}
      
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold text-purple-600">Your Training Overview</h1>
        <div className="flex gap-2 items-center">
        </div>
      </div>
      
      {/* Main grid container with 2 columns - flexible height for dynamic content */}
      <div className="grid grid-cols-1 md:[grid-template-columns:1.5fr_1fr] gap-6 min-h-[calc(100vh-12rem)] md:items-start auto-rows-max">
        {/* Left Column */}
        <div className="space-y-6 flex flex-col">
          {/* Training Overview Section */}
          <TrainingOverview 
            weekDistance={weekDistance}
            trainingPlan={trainingPlan} 
            userData={userData}
          />

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold text-purple-600">
            Your Training Overview
          </h1>
          <div className="flex gap-2 items-center"></div>
        </div>

        {/* Main grid container with 2 columns - flexible height for dynamic content */}
        <div className="grid grid-cols-1 md:[grid-template-columns:1.5fr_1fr] gap-6 min-h-[calc(100vh-12rem)] md:items-start auto-rows-max">
          {/* Left Column */}
          <div className="space-y-6 flex flex-col">
            {/* Training Overview Section */}
            <TrainingOverview
              weekDistance={weekDistance}
              trainingPlan={trainingPlan}
              userData={userData}
              setShowPremiumModal={setShowPremiumModal}
            />

            {/* Recent Activities Section */}
            <section className="flex flex-col">
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-2xl font-bold">Recent Activities</h2>
                {!userData?.authProviders?.some(
                  (provider) => provider.provider === "STRAVA"
                ) && (
                  <a
                    href="https://www.strava.com/oauth/authorize?client_id=121356&response_type=code&redirect_uri=http://localhost:5173/strava/callback&approval_prompt=auto&scope=activity:read_all"
                    className="hidden sm:block hover:opacity-90 transition-opacity"
                  >
                    <img
                      src={connectWithStrava}
                      alt="Connect with Strava"
                      className="h-8"
                    />
                  </a>
                )}
              </div>
              <Button
                className="w-full mb-3"
                variant="secondary"
                onClick={() => setIsAddActivityOpen(true)}
              >
                <Plus className="mr-2" size={18} />
                Add Activity
              </Button>
              <div className="space-y-2 pr-1 min-h-[700px] max-h-[60vh] md:max-h-[calc(100vh-25rem)] overflow-y-auto">
                {isLoading ? (
                  <Card>
                    <CardContent className="pt-4 pb-4">
                      <p>Loading activities...</p>
                    </CardContent>
                  </Card>
                ) : activities.length === 0 ? (
                  <Card>
                    <CardContent className="pt-4 pb-4">
                      <p>No activities yet. Add your first activity!</p>
                    </CardContent>
                  </Card>
                ) : (
                  activities.map((activity) => (
                    <ActivityCard
                      key={activity._id}
                      activity={activity}
                      onActivityClick={setDetailActivity}
                      onEditClick={setEditActivity}
                      onDeleteClick={handleDeleteActivity}
                    />
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Current Goal Section */}
            <CurrentGoalCard
              goal={goal}
              goalProgress={goalProgress}
              daysLeft={daysLeft}
              workoutStreak={workoutStreak}
              streakMessage={streakMessage}
            />

            {/* Next Training Session */}
            <NextTrainingSession
              nextSession={nextSession}
              isNextSessionLoading={isNextSessionLoading}
              nextSessionError={nextSessionError}
              onCompleteSession={handleCompleteSession}
              onNavigateToCalendar={(sessionId) =>
                navigate(`/calender?session=${sessionId}`)
              }
            />

            {/* Sessions to Confirm */}
            <SessionsToConfirm
              trainingPlan={trainingPlan}
              onCompleteSession={handleCompleteSession}
              onNavigateToCalendar={(sessionId) =>
                navigate(`/calender?session=${sessionId}`)
              }
            />
          </div>
        </div>

        <ActivityForm
          open={isAddActivityOpen || !!editActivity}
          onOpenChange={(val) => {
            setIsAddActivityOpen(val);
            if (!val) setEditActivity(null);
          }}
          onSuccess={() => {
            // Always refresh activities list
            fetchActivities();
            setEditActivity(null);

            // Always refresh training session data after activity creation
            // This ensures the dashboard stays in sync whether auto-matching occurred or not
            fetchNextSession();
            fetchTrainingPlan();
          }}
          activity={editActivity}
        />

        <ActivityDetails
          open={!!detailActivity}
          onOpenChange={(val) => {
            if (!val) setDetailActivity(null);
          }}
          activity={detailActivity}
        />
      </div>

      {/* Premium upgrade modal - shown when free users try to access premium features */}
      <PremiumModal
        open={showPremiumModal}
        onOpenChange={setShowPremiumModal}
        onUpgrade={() => {
          setShowPremiumModal(false);
          navigate("/premium");
        }}
      />

      {/* Training Plan Completion Modal */}
      <TrainingPlanCompletionModal
        isOpen={showCompletionModal}
        onClose={() => setShowCompletionModal(false)}
        goalType={goal?.type || "Training Plan"}
      />

    </>
  );
}
