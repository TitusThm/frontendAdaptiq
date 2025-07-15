import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Progress } from "../../components/ui/progress";
import { Info, Plus, Bike, Waves, Footprints, CheckCircle, Pencil, Trash2, MoreVertical, Flame, Calendar, Layers, Moon, Crown } from "lucide-react";
import { useState, useEffect } from "react";
import { ActivityForm } from "../../components/ActivityForm";
import { ActivityDetails } from "../../components/ActivityDetails";
import { getUserActivities, deleteActivity } from "../../services/activityService";
import { format } from "date-fns";
import { useAuth } from "../../contexts/AuthContext";
import { getNextTrainingSession, getTrainingPlans } from "../../services/trainingPlanService";
import { useNavigate, useSearchParams } from "react-router-dom";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "../../components/ui/dropdown-menu";
import { formatSessionType, formatGoalType, formatIntensity } from "../../utils/formatters";
import { TrainingPlanLoader } from "../../components/TrainingPlanLoader";
import connectWithStrava from "../../assets/btn_strava_connect_with_orange.svg";
import { isPremiumUser } from "../../utils/premiumHelper";
import { getUser } from "../../api/user/user";

// AI Coach Update Component - Provides dynamic feedback based on training patterns
const AICoachUpdate = ({ trainingPlan, activities, userData, setShowPremiumModal }) => {
  const navigate = useNavigate();
  
  // Check if user is premium
  const isPremium = isPremiumUser(userData);
  
  const handleCreateNewPlan = () => {
    // Clear any existing questionnaire answers to ensure fresh start
    sessionStorage.removeItem('questionnaireAnswers');
    
    // Premium users can always create new plans
    if (isPremium) {
      navigate('/questionnaire');
      return;
    }

    // Free users with active plan show premium modal
    setShowPremiumModal(true);
  };

  const getCoachMessage = () => {
    // No training plan - encourage user to start with questionnaire
    if (!trainingPlan || !trainingPlan.trainingSessions) {
      return {
        icon: <Info size={24} />,
        title: "AI Coach",
        message: "Complete the questionnaire to get personalized training insights!"
      };
    }

    const sessions = trainingPlan.trainingSessions;
    const today = new Date();
    
    // Detect consecutive skipped sessions (intervention needed)
    // Get the 5 most recent sessions that were scheduled before today
    const recentSessions = sessions
      .filter(s => s.scheduledDate && new Date(s.scheduledDate) < today)
      .sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate))
      .slice(0, 5);

    // Count consecutive skips from most recent backwards
    let consecutiveSkips = 0;
    for (const session of recentSessions) {
      if (!session.completed) {
        consecutiveSkips++;
      } else {
        break; // Stop at first completed session
      }
    }

    // Trigger intervention after 3+ consecutive skips
    if (consecutiveSkips >= 3) {
      return {
        icon: <Info size={24} />,
        title: "Training Plan Adjustment",
        message: "You've missed several sessions. Would you like to create a new plan that better fits your current schedule?",
        action: handleCreateNewPlan,
        actionText: "Create New Plan",
        isPremiumFeature: true
      };
    }

    // Fallback messages based on completion rate of sessions due so far
    const sessionsDueSoFar = sessions.filter(s => s.scheduledDate && new Date(s.scheduledDate) <= today);
    const completedSessionsDue = sessionsDueSoFar.filter(s => s.completed);
    const completionRate = sessionsDueSoFar.length > 0 ? completedSessionsDue.length / sessionsDueSoFar.length : 1;
    
    if (completionRate > 0.8) {
      return {
        icon: <Info size={24} />,
        title: "Great Progress!",
        message: "You're staying consistent with your training plan. Keep up the excellent work!"
      };
    } else if (completionRate > 0.6) {
      return {
        icon: <Info size={24} />,
        title: "Stay Consistent",
        message: "You're making good progress! Try to stick to your scheduled sessions for optimal results."
      };
    } else {
      return {
        icon: <Info size={24} />,
        title: "Get Back on Track",
        message: "Your training plan is waiting for you. Small consistent steps lead to big achievements!"
      };
    }
  };

  const coachMessage = getCoachMessage();

  return (
    <Card className="text-white bg-gradient-to-br from-purple-400 via-purple-600 to-purple-900 shadow-lg border-0 relative overflow-visible">
      <CardContent className="pt-6 relative overflow-visible">
        {/* Background pattern with multiple circles */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/8 rounded-full -translate-y-16 translate-x-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
        <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-purple-400/20 rounded-full -translate-y-8"></div>
        <div className="absolute bottom-2 right-1/4 w-12 h-12 bg-white/6 rounded-full"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            {coachMessage.icon}
            <h3 className="text-xl font-semibold">{coachMessage.title}</h3>
          </div>
          <p className="mb-3">{coachMessage.message}</p>
          {coachMessage.action && (
            <div className="relative group inline-block">
              <Button 
                variant="secondary" 
                size="sm"
                onClick={coachMessage.action}
                className="bg-white text-purple-600 hover:bg-gray-100"
              >
                {coachMessage.actionText}
              </Button>
              {coachMessage.isPremiumFeature && !isPremium && (
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-purple-600 text-white text-xs px-3 py-2 rounded-lg shadow-lg z-50 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-purple-600 rotate-45"></div>
                  <Crown className="w-3 h-3 inline mr-1" />
                  Premium feature - Click to upgrade!
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default function Dashboard() {
  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuth();
  const [nextSession, setNextSession] = useState(null);
  const [isNextSessionLoading, setIsNextSessionLoading] = useState(true);
  const [nextSessionError, setNextSessionError] = useState(null);
  const [trainingPlan, setTrainingPlan] = useState(null);
  const [goal, setGoal] = useState(null);
  const [goalProgress, setGoalProgress] = useState(0);
  const [daysLeft, setDaysLeft] = useState(null);
  const [weekDistance, setWeekDistance] = useState(0);
  const [workoutStreak, setWorkoutStreak] = useState(0);
  const [streakMessage, setStreakMessage] = useState('');
  const navigate = useNavigate();
  const [editActivity, setEditActivity] = useState(null);
  const [detailActivity, setDetailActivity] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [isPlanCreating, setIsPlanCreating] = useState(false);
  const [userData, setUserData] = useState(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  const fetchActivities = async () => {
    try {
      const data = await getUserActivities();
      setActivities(data);
    } catch (error) {
      console.error('Failed to fetch activities:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserData = async () => {
    try {
      const data = await getUser();
      setUserData(data);
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    }
  };

  const fetchNextSession = async () => {
    if (!token) return;
    setIsNextSessionLoading(true);
    setNextSessionError(null);
    try {
      const session = await getNextTrainingSession(token);
      setNextSession(session);
    } catch (error) {
      setNextSessionError(error.response?.data?.error || 'Failed to fetch next session');
      setNextSession(null);
    } finally {
      setIsNextSessionLoading(false);
    }
  };

  const fetchTrainingPlan = async () => {
    if (!token) return;
    try {
      const plans = await getTrainingPlans(token);
      if (plans && plans.length > 0) {
        setTrainingPlan(plans[0]);
        setGoal(plans[0].goal);
        // Calculate progress
        if (plans[0].goal && plans[0].trainingSessions) {
          let progress = 0;
          if (plans[0].goal.type === 'DISTANCE') {
            // Sum completed session distances
            const completedDistance = plans[0].trainingSessions.filter(s => s.completed).reduce((sum, s) => sum + (s.distance || 0), 0);
            progress = (completedDistance / plans[0].goal.targetValue) * 100;
          } else if (plans[0].goal.type === 'SESSION') {
            // Count completed sessions
            const completedSessions = plans[0].trainingSessions.filter(s => s.completed).length;
            progress = (completedSessions / plans[0].goal.targetValue) * 100;
          } else if (plans[0].goal.type === 'DURATION') {
            // Sum completed session durations
            const completedDuration = plans[0].trainingSessions.filter(s => s.completed).reduce((sum, s) => sum + (s.duration || 0), 0);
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
      setTrainingPlan(null);
      setGoal(null);
      setGoalProgress(0);
      setDaysLeft(null);
      setWorkoutStreak(0);
      setStreakMessage('');
    }
  };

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
      return { streak: 0, message: 'No training sessions scheduled yet' };
    }
    
    // Sort sessions by scheduled date (most recent first)
    const sortedSessions = [...trainingSessions]
      .filter(session => session.scheduledDate) // Only sessions with dates
      .sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate));
    
    let streak = 0;
    let message = '';
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time for date comparison
    
    // Separate today's sessions from past sessions to handle them differently
    // Past sessions: Can break streak if missed, always count if completed
    // Today's sessions: Completed ones count toward streak, incomplete ones don't break it
    const pastSessions = sortedSessions.filter(session => {
      const sessionDate = new Date(session.scheduledDate);
      sessionDate.setHours(0, 0, 0, 0);
      return sessionDate < today;
    });
    
    const todaySessions = sortedSessions.filter(session => {
      const sessionDate = new Date(session.scheduledDate);
      sessionDate.setHours(0, 0, 0, 0);
      return sessionDate.getTime() === today.getTime();
    });
    
    if (pastSessions.length === 0 && todaySessions.length === 0) {
      return { streak: 0, message: 'Your training plan starts soon!' };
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
          const dayName = sessionDate.toLocaleDateString('en-US', { weekday: 'long' });
          const dateString = sessionDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          missedWorkoutInfo = `You missed a workout on ${dayName}, ${dateString}`;
        }
        break; // Stop counting - streak is broken
      }
    }
    
    // Add today's completed sessions to the streak
    // This allows users to see their streak grow in real-time as they complete today's workouts
    const todayCompletedSessions = todaySessions.filter(session => session.completed);
    streak += todayCompletedSessions.length;
    
    // Check if there's a session scheduled for today that's not completed
    const todayIncompleteSession = todaySessions.find(session => !session.completed);

    // Generate appropriate message based on current streak status and today's sessions
    if (streak > 0) {
      // User has an active streak, show motivating messages
      if (todayIncompleteSession) {
        // There's still a workout left today - encourage them to maintain streak
        message = 'Complete your workout today to keep the streak going!';
      } else if (streak === 1) {
        message = 'Great start! Keep it going!';
      } else if (streak < 5) {
        message = 'Building momentum!';
      } else if (streak < 10) {
        message = 'You\'re on fire!';
      } else {
        message = 'Incredible consistency!';
      }
    } else if (streak === 0) {
      // No current streak - determine why and provide appropriate guidance
      if (todayIncompleteSession) {
        message = 'Complete today\'s workout to start your streak!';
      } else if (missedWorkoutInfo) {
        // They missed a recent workout - show which one
        message = missedWorkoutInfo;
      } else {
        message = 'Complete your first workout to start your streak!';
      }
    }
    
    return { streak, message };
  };

  // Helper to get start and end of current week (Monday to Sunday)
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

  // Calculate total distance for this week from activities
  useEffect(() => {
    if (!activities || activities.length === 0) {
      setWeekDistance(0);
      return;
    }
    const { start, end } = getWeekRange();
    const total = activities
      .filter(a => {
        const d = new Date(a.startTime);
        return d >= start && d <= end;
      })
      .reduce((sum, a) => sum + (a.distance || 0), 0);
    setWeekDistance((total / 1000).toFixed(2).replace('.', ',')); // One decimal, comma as separator
  }, [activities]);

  useEffect(() => {
    fetchActivities();
    fetchNextSession();
    fetchTrainingPlan();
    fetchUserData();
    // eslint-disable-next-line
  }, [token]);

  // Handle training plan creation from questionnaire
  useEffect(() => {
    const creating = searchParams.get('creating');
    
    if (creating === 'true') {
      setIsPlanCreating(true);
      
      // Check for hideLoadingScreen flag every 100ms
      const checkForHideFlag = () => {
        const shouldHide = sessionStorage.getItem('hideLoadingScreen');
        if (shouldHide === 'true') {
          setIsPlanCreating(false);
          sessionStorage.removeItem('hideLoadingScreen');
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
  }, [searchParams]);

  // Format pace from m/s to min/km
  const formatPace = (speedMps) => {
    if (!speedMps) return '—';
    const pacePerKm = (1000 / speedMps) / 60;
    const minutes = Math.floor(pacePerKm);
    const seconds = Math.round((pacePerKm - minutes) * 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}/km`;
  };

  // Format duration from seconds or minutes
  const formatDuration = (secondsOrMinutes) => {
    if (secondsOrMinutes == null) return '—';
    // If less than 1000, assume minutes; if more, assume seconds
    if (secondsOrMinutes > 1000) {
      const minutes = Math.floor(secondsOrMinutes / 60);
      const remainingSeconds = secondsOrMinutes % 60;
      return `${minutes}min ${remainingSeconds}s`;
    }
    return `${secondsOrMinutes} min`;
  };

  // Helper to format pace based on activity type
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

  // Helper to format activity pace by type
  const formatActivityPace = (activity) => {
    if (activity.type === 'RUNNING') {
      // min/km
      if (!activity.averageSpeed) return '—';
      const pace = 1000 / activity.averageSpeed / 60;
      const min = Math.floor(pace);
      const sec = Math.round((pace - min) * 60);
      return `${min}:${sec.toString().padStart(2, '0')} min/km`;
    } else if (activity.type === 'CYCLING') {
      // km/h
      return activity.averageSpeed ? (activity.averageSpeed * 3.6).toFixed(1) + ' km/h' : '—';
    } else if (activity.type === 'SWIMMING') {
      // min/100m
      if (!activity.distance || !activity.duration) return '—';
      const minPer100m = (activity.duration / 60) / (activity.distance / 100);
      const min = Math.floor(minPer100m);
      const sec = Math.round((minPer100m - min) * 60);
      return `${min}:${sec.toString().padStart(2, '0')} /100m`;
    }
    return '—';
  };

  // --- Handlers for Skip and Complete using fetch ---
  /**
   * Marks a training session as not completed ("skipped").
   * Sets completed: false in the backend and refreshes the dashboard state.
   * There is no explicit 'skipped' field in the model.
   * @param {Object} session - The training session object to mark as not completed
   */
  const handleSkipSession = async (session) => {
    if (!session) return; // Guard: no session provided
    try {
      // Send update to backend to mark session as not completed ("skipped") and clear activity link
      const res = await fetch(`http://localhost:3000/api/training-sessions/${session._id}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          credentials: 'include', // Send cookies if needed
          body: JSON.stringify({ 
            completed: false,
            activity: null // Clear the activity reference so session can be matched again
          })
        }
      );
      if (!res.ok) throw new Error('Failed to update session');
      // Refresh next session and plan to reflect changes
      fetchNextSession();
      fetchTrainingPlan();
    } catch (error) {
      alert("Failed to update session: " + error.message);
    }
  };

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
      // Refresh next session and plan to reflect changes
      fetchNextSession();
      fetchTrainingPlan();
    } catch (error) {
      alert("Failed to update session: " + error.message);
    }
  };

  // Handler for deleting an activity
  const handleDeleteActivity = async (activityId) => {
    if (!window.confirm("Are you sure you want to delete this activity?")) return;
    try {
      await deleteActivity(activityId);
      fetchActivities();
    } catch (error) {
      alert("Failed to delete activity: " + error.message);
    }
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 max-w-7xl pb-16 sm:pb-12">
      {/* Training Plan Creation Loading Overlay */}
      {isPlanCreating && <TrainingPlanLoader />}
      
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold text-purple-600">Your Training Overview</h1>
        <div className="flex gap-2 items-center">
          {/* Temporary streak testing buttons - remove in production */}
          <div className="hidden sm:flex gap-1 mr-4 p-2 bg-yellow-100 rounded-lg border border-yellow-300">
            <span className="text-xs text-yellow-700 mr-2">Test Streak:</span>
            {[0, 1, 3, 7, 12].map(num => (
              <Button 
                key={num}
                size="sm" 
                variant="outline" 
                className="text-xs px-2 py-1 h-6"
                onClick={() => {
                  setWorkoutStreak(num);
                  setStreakMessage(num === 0 ? 'No workouts yet' : num === 1 ? 'Great start!' : num < 5 ? 'Building momentum!' : num < 10 ? 'You\'re on fire!' : 'Incredible consistency!');
                }}
              >
                {num}
              </Button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Main grid container with 2 columns - flexible height for dynamic content */}
      <div className="grid grid-cols-1 md:[grid-template-columns:1.5fr_1fr] gap-6 min-h-[calc(100vh-12rem)] md:items-start auto-rows-max">
        {/* Left Column */}
        <div className="space-y-6 flex flex-col">
          {/* Training Overview Section */}
          <div className="grid md:[grid-template-columns:1fr_2fr] gap-6">
            {/* This Week */}
            <Card>
              <CardHeader>
                <CardTitle>This Week</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-4xl font-bold whitespace-nowrap">{weekDistance} km</div>
                <CardDescription>Total Distance</CardDescription>
              </CardContent>
            </Card>

            {/* AI Coach Update */}
            <AICoachUpdate 
              trainingPlan={trainingPlan} 
              activities={activities} 
              userData={userData}
              setShowPremiumModal={setShowPremiumModal}
            />
          </div>

          {/* Recent Activities Section */}
          <section className="flex flex-col">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-2xl font-bold">Recent Activities</h2>
              <a href="https://www.strava.com/oauth/authorize?client_id=121356&response_type=code&redirect_uri=http://localhost:5173/strava/callback&approval_prompt=auto&scope=activity:read_all" 
                className="hidden sm:block hover:opacity-90 transition-opacity">
                <img 
                  src={connectWithStrava} 
                  alt="Connect with Strava" 
                  className="h-8"
                />
              </a>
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
                activities.map((activity) => {
                  // Accent color and icon by type
                  let accent = 'bg-green-500';
                  let icon = <Footprints className="w-3 h-3" />;
                  let badge = 'bg-green-100 text-green-800';
                  if (activity.type === 'CYCLING') {
                    accent = 'bg-blue-500';
                    icon = <Bike className="w-3 h-3" />;
                    badge = 'bg-blue-100 text-blue-800';
                  } else if (activity.type === 'SWIMMING') {
                    accent = 'bg-purple-500';
                    icon = <Waves className="w-3 h-3" />;
                    badge = 'bg-purple-100 text-purple-800';
                  } else if (activity.type === 'MULTI_SPORT') {
                    accent = 'bg-orange-500';
                    icon = <Layers className="w-3 h-3" />;
                    badge = 'bg-orange-100 text-orange-800';
                  } else if (activity.type === 'REST') {
                    accent = 'bg-gray-500';
                    icon = <Moon className="w-3 h-3" />;
                    badge = 'bg-gray-100 text-gray-800';
                  }
                  return (
                    <div key={activity._id} className="flex">
                      <Card 
                        className="flex-1 shadow-md rounded-lg bg-white cursor-pointer hover:shadow-lg transition-shadow"
                        onClick={() => setDetailActivity(activity)}
                      >
                        <CardContent className="pt-0 pb-3 px-3">
                          <div className="flex items-center justify-between mb-1 w-full">
                            {/* Sports badge on the left */}
                            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${badge}`}>{icon}{formatSessionType(activity.type)}</span>
                            {/* Date badge and three-dot menu on the right */}
                            <div className="flex items-center gap-1">
                              {/* Data source badge */}
                              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                                activity.dataSource === 'STRAVA' 
                                  ? 'bg-orange-100 text-orange-700'
                                  : 'bg-gray-100 text-gray-600'
                              }`}>
                                {activity.dataSource === 'STRAVA' ? 'STRAVA' : 'MANUAL'}
                              </span>
                              <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full text-[10px] font-medium">
                                {format(new Date(activity.startTime), "dd MMM yyyy")}
                              </span>
                                                              <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <button 
                                      className="p-1 rounded hover:bg-gray-100 focus:outline-none"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <MoreVertical className="w-4 h-4 text-gray-500" />
                                    </button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-32">
                                    <DropdownMenuItem 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setDetailActivity(activity);
                                      }} 
                                      className="text-gray-700"
                                    >
                                      <Info className="w-4 h-4 mr-2" /> Details
                                    </DropdownMenuItem>
                                                                      <DropdownMenuItem 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditActivity(activity);
                                      }} 
                                      className={`text-gray-700 ${activity.dataSource === 'STRAVA' ? 'opacity-50 cursor-not-allowed' : ''}`}
                                      disabled={activity.dataSource === 'STRAVA'}
                                    >
                                      <Pencil className="w-4 h-4 mr-2" /> Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteActivity(activity._id);
                                      }} 
                                      className={`text-red-600 ${activity.dataSource === 'STRAVA' ? 'opacity-50 cursor-not-allowed' : ''}`}
                                      disabled={activity.dataSource === 'STRAVA'}
                                    >
                                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                          <h3 className="font-semibold text-base mb-0.5 truncate">{activity.name}</h3>
                          <div className="grid grid-cols-3 gap-2 mt-1">
                            <div className="text-center">
                              <p className="text-[10px] text-muted-foreground">DISTANCE</p>
                              <p className="font-bold text-base text-black">{(activity.distance / 1000).toFixed(2)} km</p>
                            </div>
                            <div className="text-center">
                              <p className="text-[10px] text-muted-foreground">PACE</p>
                              <p className="font-bold text-base text-black">{formatActivityPace(activity)}</p>
                            </div>
                            <div className="text-center">
                              <p className="text-[10px] text-muted-foreground">TIME</p>
                              <p className="font-bold text-base text-black">{formatDuration(activity.duration)}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Current Goal Section */}
          <Card>
            <CardHeader>
              <CardTitle>Current Goal</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl font-bold text-purple-600">
                  {goal ? (goal.description || formatGoalType(goal.type)) : '—'}
                </span>
                {goal && goal.endDate && (
                  <span className="text-sm font-normal text-gray-500 text-right">{format(new Date(goal.endDate), "dd MMM yyyy")}</span>
                )}
              </div>
              {/* Timeline Progress Bar */}
              {goal && goal.startDate && goal.endDate ? (
                <div className="relative w-full h-6 mb-4 flex items-center">
                  {/* Bar background with subtle shadow */}
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-2 bg-gray-200 rounded-full shadow-inner" />
                  {/* Bar fill up to today */}
                  {(() => {
                    const start = new Date(goal.startDate);
                    const end = new Date(goal.endDate);
                    const today = new Date();
                    const total = end - start;
                    const elapsed = Math.min(today - start, total);
                    const percent = total > 0 ? Math.max(0, Math.min(100, (elapsed / total) * 100)) : 0;
                    return (
                      <div
                        className="absolute left-0 top-1/2 -translate-y-1/2 h-2 bg-gradient-to-r from-purple-600 to-purple-400 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.4)] transition-all duration-500"
                        style={{ width: `${percent}%`}}
                      />
                    );
                  })()}
                </div>
              ) : (
                <Progress value={goalProgress} className="mb-4" />
              )}
                <div className="flex justify-between items-stretch gap-4">
                  <div className={`p-4 rounded-lg transition-all duration-300 flex-1 min-h-[120px] flex flex-col justify-center ${
                    daysLeft === null 
                      ? 'bg-gray-100 border-2 border-gray-200' 
                      : daysLeft > 30 
                        ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200' 
                        : daysLeft > 14
                          ? 'bg-gradient-to-br from-blue-100 to-purple-100 border-2 border-blue-300'
                          : 'bg-gradient-to-br from-purple-100 to-purple-200 border-2 border-purple-300 shadow-lg'
                  }`}>
                    <div className="flex items-center gap-2 mb-1">
                      <p className={`text-sm font-medium ${
                        daysLeft === null 
                          ? 'text-gray-600' 
                          : daysLeft > 30 
                            ? 'text-blue-700'
                            : 'text-purple-700'
                      }`}>
                        Days Left
                      </p>
                      <Calendar className={`w-5 h-5 ${
                        daysLeft === null 
                          ? 'text-gray-400' 
                          : daysLeft > 30 
                            ? 'text-blue-600'
                            : 'text-purple-600'
                      }`} />
                    </div>
                    <p className={`text-2xl font-bold ${
                      daysLeft === null 
                        ? 'text-gray-600' 
                        : daysLeft > 30 
                          ? 'text-blue-700' 
                          : daysLeft > 14
                            ? 'text-blue-800'
                            : 'text-purple-700'
                    }`}>
                      {daysLeft !== null ? `${daysLeft} days` : '—'}
                    </p>
                    {daysLeft !== null && (
                      <p className={`text-xs mt-1 leading-tight ${
                        daysLeft > 30 
                          ? 'text-blue-600' 
                          : 'text-purple-600'
                      }`}>
                        {daysLeft > 30 
                          ? 'Plenty of time to achieve your goal!' 
                          : daysLeft > 14 
                            ? 'Keep pushing, you\'re on track!' 
                            : 'Final stretch, give it your all!'}
                      </p>
                    )}
                  </div>
                  <div className={`p-4 rounded-lg transition-all duration-300 flex-1 min-h-[120px] flex flex-col justify-center ${
                    workoutStreak === 0 
                      ? 'bg-gray-100 border-2 border-gray-200' 
                      : workoutStreak < 5 
                        ? 'bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-200' 
                        : workoutStreak < 10 
                          ? 'bg-gradient-to-br from-orange-100 to-red-100 border-2 border-orange-300'
                          : 'bg-gradient-to-br from-orange-100 to-orange-200 border-2 border-orange-500 shadow-lg'
                  }`}>
                                       <div className="flex items-center gap-2 mb-1">
                       <p className={`text-sm font-medium ${
                         workoutStreak === 0 ? 'text-gray-600' : 'text-orange-700'
                       }`}>
                         {workoutStreak >= 10 ? 'Fire Streak' : 'Streak'}
                       </p>
                       {workoutStreak === 0 ? (
                         <Flame className="w-5 h-5 text-gray-400 stroke-2" style={{fill: 'none'}} />
                       ) : workoutStreak < 5 ? (
                         <Flame className="w-5 h-5 text-orange-500" />
                       ) : workoutStreak < 10 ? (
                         <div className="flex">
                           <Flame className="w-5 h-5 text-orange-600 -ml-0" />
                           <Flame className="w-5 h-5 text-orange-600 -ml-1" />
                         </div>
                       ) : (
                         <div className="flex">
                           <Flame className="w-5 h-5 text-orange-700 -ml-0" />
                           <Flame className="w-5 h-5 text-orange-700 -ml-1" />
                           <Flame className="w-5 h-5 text-orange-700 -ml-1" />
                         </div>
                       )}
                     </div>
                    <p className={`text-2xl font-bold ${
                      workoutStreak === 0 
                        ? 'text-gray-600' 
                        : workoutStreak < 5 
                          ? 'text-orange-600' 
                          : workoutStreak < 10 
                            ? 'text-red-600'
                            : 'text-orange-700'
                    }`}>
                      {workoutStreak} {workoutStreak === 1 ? 'workout' : 'workouts'}
                    </p>
                    {streakMessage && (
                      <p className={`text-xs mt-1 leading-tight ${
                        workoutStreak === 0 ? 'text-gray-500' : 'text-orange-600'
                      }`}>
                        {streakMessage}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
  
            {/* Next Training Session */}
            <Card>
              <CardHeader>
                <CardTitle>Next Training Session</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {isNextSessionLoading ? (
                    <p>Loading next session...</p>
                  ) : nextSessionError ? (
                    <p className="text-red-500">{nextSessionError}</p>
                  ) : nextSession ? (
                    <>
                      <div>
                        {/* Type badge */}
                        {nextSession.type && (
                          <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold uppercase mb-1 ${
                            nextSession.type === 'RUNNING' ? 'bg-green-100 text-green-800' :
                            nextSession.type === 'CYCLING' ? 'bg-blue-100 text-blue-800' :
                            nextSession.type === 'SWIMMING' ? 'bg-purple-100 text-purple-800' :
                            nextSession.type === 'MULTI_SPORT' ? 'bg-orange-100 text-orange-800' :
                            nextSession.type === 'REST' ? 'bg-gray-100 text-gray-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {(() => {
                              switch(nextSession.type) {
                                case 'RUNNING':
                                  return <Footprints className="w-3 h-3" />;
                                case 'CYCLING':
                                  return <Bike className="w-3 h-3" />;
                                case 'SWIMMING':
                                  return <Waves className="w-3 h-3" />;
                                case 'MULTI_SPORT':
                                  return <Layers className="w-3 h-3" />;
                                case 'REST':
                                  return <Moon className="w-3 h-3" />;
                                default:
                                  return null;
                              }
                            })()}
                            {formatSessionType(nextSession.type)}
                          </span>
                        )}
                        <h3 className="text-xl font-semibold text-purple-600">
                          {nextSession.title || '—'}
                        </h3>
                        <p className="text-sm text-muted-foreground">{nextSession.scheduledDate ? format(new Date(nextSession.scheduledDate), "EEEE, dd MMM yyyy") : '—'}</p>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground uppercase">DISTANCE</p>
                          <p className="text-sm font-semibold">{nextSession.distance ? `${nextSession.distance} km` : '—'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground uppercase">DURATION</p>
                          <p className="text-sm font-semibold">{nextSession.duration ? `${nextSession.duration} min` : '—'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground uppercase">PACE</p>
                          <p className="text-sm font-semibold">{formatPlannedPace(nextSession.type, nextSession.duration, nextSession.distance)}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground uppercase">INTENSITY</p>
                          <p className="text-sm font-semibold">{nextSession.intensity ? formatIntensity(nextSession.intensity) : '—'}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground uppercase">DESCRIPTION</p>
                          <p className="text-sm">
                            {nextSession.description || 'No description provided.'}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-4 mt-4">
                        <Button
                          variant="outline"
                          className={`flex-1 flex items-center justify-center gap-2 text-lg font-semibold transition-all duration-150
                            ${
                              !nextSession.scheduledDate ||
                              new Date(nextSession.scheduledDate).toDateString() !== new Date().toDateString() ||
                              nextSession.completed
                                ? 'bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed opacity-70 hover:bg-gray-200'
                                : 'border-green-600 text-green-700 hover:bg-green-600 hover:text-white hover:shadow-lg'
                            }
                          `}
                          onClick={() => handleCompleteSession(nextSession)}
                          disabled={
                            !nextSession.scheduledDate ||
                            new Date(nextSession.scheduledDate).toDateString() !== new Date().toDateString() ||
                            nextSession.completed
                          }
                          title={
                            !nextSession.scheduledDate ||
                            new Date(nextSession.scheduledDate).toDateString() !== new Date().toDateString()
                              ? 'You can only mark this session as done on the scheduled day.'
                              : nextSession.completed
                                ? 'Session already completed.'
                                : 'Mark as done'
                          }
                        >
                          <CheckCircle className="w-5 h-5" />
                          Done
                        </Button>
                        <Button
                          className="flex-1 flex items-center justify-center gap-2 text-lg font-semibold"
                          onClick={() => navigate(`/calender?session=${nextSession._id}`)}
                        >
                          Open
                        </Button>
                      </div>
                    </>
                  ) : (
                    <p>No upcoming training session found.</p>
                  )}
                </div>
              </CardContent>
            </Card>
  
            {/* Sessions to Confirm Tile */}
            {trainingPlan && trainingPlan.trainingSessions && trainingPlan.trainingSessions.length > 0 && (
              (() => {
                // Get last 5 uncompleted sessions before today (excluding today's session)
                const today = new Date();
                const todayDateString = today.toDateString();
                const sessionsToConfirm = trainingPlan.trainingSessions
                  .filter(s => {
                    const sessionDate = new Date(s.scheduledDate);
                    const sessionDateString = sessionDate.toDateString();
                    // Exclude sessions that are completed, scheduled for today, or in the future
                    return !s.completed && sessionDateString !== todayDateString && sessionDate < today;
                  })
                  .sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate))
                  .slice(0, 5);
                return (
                  <Card>
                    <CardHeader>
                      <CardTitle>Sessions to Confirm</CardTitle>
                      <CardDescription>Did you complete these recent sessions?</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {sessionsToConfirm.length === 0 ? (
                          <div className="text-center text-green-700 font-semibold py-4">
                            All recent sessions are confirmed! Keep up the great work!
                          </div>
                        ) : (
                          sessionsToConfirm.map(session => (
                            <div key={session._id} className="flex items-center justify-between border-b pb-2 last:border-b-0 last:pb-0">
                              <div className="flex items-center gap-2">
                                {/* Type icon */}
                                {(() => {
                                  switch(session.type) {
                                    case 'RUNNING':
                                      return <Footprints className="w-5 h-5 text-green-800" />;
                                    case 'CYCLING':
                                      return <Bike className="w-5 h-5 text-blue-800" />;
                                    case 'SWIMMING':
                                      return <Waves className="w-5 h-5 text-purple-800" />;
                                    case 'MULTI_SPORT':
                                      return <Layers className="w-5 h-5 text-orange-800" />;
                                    case 'REST':
                                      return <Moon className="w-5 h-5 text-gray-800" />;
                                    default:
                                      return null;
                                  }
                                })()}
                                <div>
                                  <div className="font-semibold text-purple-700">{session.title || formatSessionType(session.type)}</div>
                                  <div className="text-sm text-gray-500">{format(new Date(session.scheduledDate), "EEEE, dd MMM yyyy")}</div>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  className="flex items-center gap-2"
                                  onClick={() => navigate(`/calender?session=${session._id}`)}
                                >
                                  Open
                                </Button>
                                <Button
                                  variant="outline"
                                  className="flex items-center gap-2 border-green-600 text-green-700 hover:bg-green-600 hover:text-white"
                                  onClick={() => handleCompleteSession(session)}
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  Done
                                </Button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })()
            )}
          </div>
        </div>
  
        <ActivityForm
          open={isAddActivityOpen || !!editActivity}
          onOpenChange={val => {
            setIsAddActivityOpen(val);
            if (!val) setEditActivity(null);
          }}
          onSuccess={(activityData) => {
            console.log('Dashboard onSuccess - received activityData:', activityData);
            
            // Always refresh activities list
            fetchActivities();
            setEditActivity(null);
            
            // Always refresh training session data after activity creation
            // This ensures the dashboard stays in sync whether auto-matching occurred or not
            console.log('Dashboard onSuccess - Refreshing training data');
            fetchNextSession();
            fetchTrainingPlan();
            
            // Log auto-match result for debugging
            if (activityData?.autoMatchResult?.matched) {
              console.log('Dashboard onSuccess - Auto-match occurred:', activityData.autoMatchResult);
            } else {
              console.log('Dashboard onSuccess - No auto-match result found');
            }
          }}
          activity={editActivity}
        />
  
  <ActivityDetails
        open={!!detailActivity}
        onOpenChange={val => {
          if (!val) setDetailActivity(null);
        }}
        activity={detailActivity}
      />

      {/* Premium Required Modal */}
      {showPremiumModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md mx-4 text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-full p-4">
                <Crown className="w-8 h-8 text-white" />
              </div>
            </div>
            <h3 className="text-2xl font-bold mb-4 text-gray-800">
              Create New Training Plan
            </h3>
            <p className="text-gray-600 mb-6">
              You currently have an active training plan. Premium users can create new training plans anytime during their active plan, while free users need to wait until their current plan is completed.
            </p>
            <div className="flex gap-3 justify-center">
              <Button
                variant="outline"
                onClick={() => setShowPremiumModal(false)}
                className="px-6"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setShowPremiumModal(false);
                  navigate("/premium");
                }}
                className="bg-purple-600 hover:bg-purple-700 px-6"
              >
                <Crown className="w-4 h-4 mr-2" />
                Upgrade for Flexibility
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
