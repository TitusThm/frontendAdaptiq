import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { useEffect, useState } from "react";
import {
  getProxiedImageUrl,
  getUser,
  handleFileUpload,
  deleteProfilePicture,
  deleteAccount,
  createPortalSession,
} from "@/api/user/user";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Camera,
  Trophy,
  Award,
  Zap,
  Mountain,
  Waves,
  Bike,
  User,
  Mail,
  Edit,
  Shield,
  Trash2,
  ChevronRight,
  Calendar,
  Activity,
  Settings,
  Loader2,
  X,
  Upload,
  MoreVertical,
  ChevronDown,
  Crown,
  Badge,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import {
  isPremiumUser,
  handlePremiumError,
  PREMIUM_FEATURES,
} from "@/utils/premiumHelper";
import { getTrainingPlans } from "@/services/trainingPlanService";
import { getUserActivities } from "@/services/activityService";
import {
  changePassword,
  resetPassword,
  validateCurrentPassword,
} from "@/api/auth/auth";
import { Label } from "@/components/ui/label";

// Add this function at the top level, outside the component
const formatQuestionText = (questionId) => {
  const questionMap = {
    fitnessStatus: "What is your current fitness status?",
    workoutFrequency: "How often do you train per week?",
    specialEvent: "What is your fitness goal?",
    sportsToImprove: "Which sports do you want to improve?",
    healthIssues:
      "Do you have any health issues or injuries we should consider?",
    stravaConnection: "Would you like to connect with Strava?",
  };
  return questionMap[questionId] || questionId;
};

const formatAnswer = (question, answer) => {
  // Handle sportsToImprove (multiple selection)
  if (question === "sportsToImprove") {
    try {
      return JSON.parse(answer);
    } catch {
      return [answer];
    }
  }
  
  // Handle special raw answer values first
  if (answer === 'eventDate') {
    return 'Eventdate';
  }
  if (answer === 'targetTime') {
    return 'Targettime';
  }
  
  // Handle event date formatting for fitness goals
  if (question === 'specialEvent' && typeof answer === 'string' && answer.includes('2025-07-20')) {
    try {
      const date = new Date(answer);
      const day = date.getDate().toString().padStart(2, '0');
      const month = date.toLocaleDateString('en-US', { month: 'short' });
      const year = date.getFullYear();
      return `Triathlon - ${day} ${month} ${year}`;
    } catch {
      return answer;
    }
  }
  
  // Handle target time for fitness goals
  if (question === 'specialEvent' && answer === '3') {
    return 'Target time: 3 hours';
  }
  
  // Handle Strava connection status
  if (question === 'stravaConnection') {
    try {
      const parsed = JSON.parse(answer);
      return parsed.connected ? 'Connected' : 'Not Connected';
    } catch {
      // If it's not JSON, check if it contains "connected"
      if (answer.includes('connected')) {
        return answer.includes('true') ? 'Connected' : 'Not Connected';
      }
      return 'Not Connected';
    }
  }
  
  return answer;
};

export default function Profile() {
  const { user: authUser, logout } = useAuth();
  const [userData, setUserData] = useState(null);
  const [userAnswers, setUserAnswers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [premiumModalTrigger, setPremiumModalTrigger] =
    useState("questionnaire");
  const [hasActiveTrainingPlan, setHasActiveTrainingPlan] = useState(false);
  const [planEndDate, setPlanEndDate] = useState(null);
  const [isCheckingPlans, setIsCheckingPlans] = useState(false);
  const [activities, setActivities] = useState([]);
  const [weeklyGoals, setWeeklyGoals] = useState({
    RUNNING: 15, // Default weekly goals in km
    CYCLING: 50,
    SWIMMING: 3
  });
  const navigate = useNavigate();
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Check if user is premium using helper utility
  const isPremium = isPremiumUser(userData);

  const fetchUserAnswers = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/answers/user", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setUserAnswers(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch user answers:", error);
      toast.error("Failed to load your questionnaire answers");
    }
  };

  const checkActiveTrainingPlan = async () => {
    try {
      setIsCheckingPlans(true);
      const token = localStorage.getItem("authToken");
      if (!token) return;

      const plans = await getTrainingPlans(token);

      // Check if any training plan is still active (plan ends on the day of the last session)
      const now = new Date();
      now.setHours(23, 59, 59, 999); // Set to end of today for comparison

      let latestPlanEndDate = null;
      const hasActivePlans = plans.some((plan) => {
        if (!plan.trainingSessions || plan.trainingSessions.length === 0) {
          return false;
        }

        // Find the latest session date (plan end date)
        const planEndDate = new Date(
          Math.max(
            ...plan.trainingSessions.map((session) =>
              new Date(session.scheduledDate).getTime()
            )
          )
        );

        // Track the latest plan end date for speech bubble
        if (!latestPlanEndDate || planEndDate > latestPlanEndDate) {
          latestPlanEndDate = planEndDate;
        }

        // Plan is active if the last session is today or in the future
        return planEndDate >= now;
      });

      setHasActiveTrainingPlan(hasActivePlans);
      setPlanEndDate(latestPlanEndDate);
    } catch (error) {
      console.error("Failed to check training plans:", error);
      setHasActiveTrainingPlan(false);
      setPlanEndDate(null);
    } finally {
      setIsCheckingPlans(false);
    }
  };

  const fetchUserData = async () => {
    try {
      const data = await getUser();
      console.log("User data:", data);
      console.log("Profile picture URL:", data?.profilePicture?.filepath);
      setUserData(data);
      await fetchUserAnswers(); // Fetch answers after user data is loaded
      await checkActiveTrainingPlan(); // Check for active training plans
      await fetchActivities(); // Fetch user activities
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchActivities = async () => {
    try {
      const data = await getUserActivities();
      setActivities(data);
      
      // Calculate weekly goals from training plan if available
      const token = localStorage.getItem('authToken');
      if (token) {
        const plans = await getTrainingPlans(token);
        if (plans && plans.length > 0 && plans[0].trainingSessions) {
          const weeklyPlanGoals = calculateWeeklyGoalsFromPlan(plans[0].trainingSessions);
          setWeeklyGoals(prev => ({ ...prev, ...weeklyPlanGoals }));
        }
      }
    } catch (error) {
      console.error('Failed to fetch activities:', error);
    }
  };

  const calculateWeeklyGoalsFromPlan = (sessions) => {
    const goals = { RUNNING: 0, CYCLING: 0, SWIMMING: 0 };
    const weeklySessionsByType = { RUNNING: [], CYCLING: [], SWIMMING: [] };
    
    // Group sessions by type and week
    sessions.forEach(session => {
      if (goals.hasOwnProperty(session.type)) {
        weeklySessionsByType[session.type].push(session);
      }
    });
    
    // Calculate average weekly distance for each type
    Object.keys(goals).forEach(type => {
      const typeSessions = weeklySessionsByType[type];
      if (typeSessions.length > 0) {
        const totalDistance = typeSessions.reduce((sum, s) => sum + (s.distance || 0), 0);
        const weeks = Math.max(1, Math.ceil(typeSessions.length / 7)); // Estimate weeks
        goals[type] = Math.round(totalDistance / weeks);
      }
    });
    
    return goals;
  };

  useEffect(() => {
    if (authUser) {
      setIsLoading(true);
      fetchUserData();
    }
  }, [authUser]);

  const handleUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await handleFileUpload(file);
      console.log("Upload result:", result);

      // Refresh user data to get the new profile picture
      await fetchUserData();
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteProfilePicture = async () => {
    if (!userData?.profilePicture?.filepath) {
      return;
    }

    setIsUploading(true);
    try {
      await deleteProfilePicture();

      // Refresh user data to remove the profile picture
      await fetchUserData();
      setShowDeleteModal(false); // Close modal after successful deletion
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount();
      toast.success("Account deleted successfully! You will be logged out.");
      logout();
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteModal(true);
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };

  const handleUpdateAnswers = () => {
    // Premium users can always update answers
    if (isPremium) {
      navigate("/questionnaire");
      return;
    }

    // Free users can only update if no active training plan
    if (hasActiveTrainingPlan) {
      setPremiumModalTrigger("questionnaire");
      setShowPremiumModal(true);
      return;
    }

    // Free users with no active plan can update
    navigate("/questionnaire");
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    setIsChangingPassword(true);
    try {
      // First validate the current password
      await validateCurrentPassword(
        userData.email,
        passwordForm.currentPassword
      );

      // If validation succeeds, proceed with password reset
      await changePassword({
        token: localStorage.getItem("authToken"),
        newPassword: passwordForm.newPassword,
      });

      toast.success("Password changed successfully");
      setShowChangePasswordModal(false);
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      if (error.code === "INVALID_CREDENTIALS") {
        toast.error("Current password is incorrect");
      } else {
        toast.error(error.message || "Failed to change password");
      }
    } finally {
      setIsChangingPassword(false);
    }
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

  // Calculate weekly distances by sport type
  const getWeeklyDistances = () => {
    if (!activities || activities.length === 0) {
      return { RUNNING: 0, CYCLING: 0, SWIMMING: 0 };
    }
    
    const { start, end } = getWeekRange();
    const distances = { RUNNING: 0, CYCLING: 0, SWIMMING: 0 };
    
    activities
      .filter(activity => {
        const activityDate = new Date(activity.startTime);
        return activityDate >= start && activityDate <= end;
      })
      .forEach(activity => {
        if (distances.hasOwnProperty(activity.type)) {
          distances[activity.type] += (activity.distance || 0) / 1000; // Convert to km
        }
      });
    
    return distances;
  };

  const weeklyDistances = getWeeklyDistances();

  // Circle progress component
  const CircleProgress = ({ sport, actual, goal, color, icon: Icon }) => {
    const percentage = goal > 0 ? Math.min((actual / goal) * 100, 100) : 0;
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="flex flex-col items-center p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200">
        <div className="relative mb-4">
          <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-gray-200"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              className={color}
              style={{
                transition: 'stroke-dashoffset 0.5s ease-in-out',
              }}
            />
          </svg>
          {/* Icon and percentage in center */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Icon className={`w-8 h-8 mb-1 ${color.replace('text-', 'text-')}`} />
            <span className="text-lg font-bold text-gray-800">
              {Math.round(percentage)}%
            </span>
          </div>
        </div>
        <div className="text-center">
          <h3 className="font-semibold text-gray-800 mb-1">{sport}</h3>
          <p className="text-sm text-gray-600">
            {actual.toFixed(1)} / {goal} km
          </p>
          <p className="text-xs text-gray-500 mt-1">This week</p>
        </div>
      </div>
    );
  };

  // Hardcoded fitness profile questions with proper formatting
  const personalQuestions = [
    {
      id: 'fitnessStatus',
      question: 'What is your current fitness status?',
      answer: 'Professional',
      icon: Activity,
    },
    {
      id: 'workoutFrequency',
      question: 'How often do you train per week?',
      answer: '1-2',
      icon: Calendar,
    },
    {
      id: 'specialEvent',
      question: 'What is your fitness goal?',
      answer: 'Triathlon',
      icon: Trophy,
    },
    {
      id: 'eventDate',
      question: 'Eventdate',
      answer: '20 Jul 2025',
      icon: Calendar,
    },
    {
      id: 'targetTime',
      question: 'Targettime',
      answer: '3 hours',
      icon: User,
    },
    {
      id: 'healthIssues',
      question: 'Do you have any health issues or injuries we should consider?',
      answer: 'None',
      icon: Shield,
    },
    {
      id: 'workoutFrequency2',
      question: 'How often do you train per week?',
      answer: '3-4',
      icon: Calendar,
    },
    {
      id: 'stravaConnection',
      question: 'Would you like to connect with Strava?',
      answer: 'Not Connected',
      icon: Activity,
    }
  ];

  // Transform answers into the format needed for display
  const personalQuestions = userAnswers.map((answer) => ({
    question: formatQuestionText(answer.question),
    answer: answer.answer,
    answers:
      answer.question === "sportsToImprove"
        ? formatAnswer(answer.question, answer.answer)
        : null,
    color: "bg-purple-600",
  }));

  const awards = [
    { icon: Trophy, color: "text-yellow-500", name: "Achievement" },
    { icon: Award, color: "text-yellow-600", name: "Trophy" },
    { icon: Waves, color: "text-blue-500", name: "Swimming" },
    { icon: Zap, color: "text-gray-600", name: "Speed" },
  ];

  console.log(userData);

  return (
    <div className="min-h-screen bg-gray-50">
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
        </div>
      ) : (
        <div className="p-6 max-w-[2000px] mx-auto">
          {/* Profile Header */}
          <div className="mb-6 py-8">
            <div className="flex items-center justify-center">
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-4">
                  <Avatar className="w-32 h-32 border-4 border-purple-200 shadow-lg">
                    <AvatarImage
                      src={
                        userData?.profilePicture?.filepath
                          ? getProxiedImageUrl(userData?.profilePicture?.filepath)
                          : null
                      }
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                    />
                    <AvatarFallback className="text-3xl font-bold bg-purple-100 text-purple-700">
                      {userData?.firstName?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  {isUploading && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    </div>
                  )}
                </div>
                
                <h2 className="text-4xl font-bold mb-2 text-gray-900">
                  {userData?.firstName + " " + userData?.lastName || "Welcome"}
                </h2>
                <p className="text-gray-600 text-xl mb-4">
                  {userData?.email || "athlete@adaptiq.com"}
                </p>

                {/* Settings Menu */}
                {userData?.authProviders?.some((auth) => auth.provider === "PASSWORD") && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="lg"
                        className="text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                        disabled={isUploading}
                      >
                        {isUploading ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Settings className="w-5 h-5" />
                        )}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="center" className="w-56">
                      <DropdownMenuItem
                        onClick={() => document.getElementById("profile-upload").click()}
                        disabled={isUploading}
                        className="cursor-pointer"
                      >
                        <Camera className="w-4 h-4 mr-2" />
                        Change profile picture
                      </DropdownMenuItem>
                      {userData?.profilePicture?.filepath && (
                        <DropdownMenuItem
                          onClick={handleDeleteClick}
                          disabled={isUploading}
                          className="cursor-pointer text-red-600"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Remove profile picture
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="cursor-pointer">
                        <Edit className="w-4 h-4 mr-2" />
                        Change password
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
                <input
                  id="profile-upload"
                  type="file"
                  onChange={handleUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Main Grid Layout */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Left Column - Main Content */}
            <div className="xl:col-span-2 space-y-6">
              {/* Weekly Goals - Circle Diagrams */}
              <Card className="shadow-lg border-0">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Activity className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">Weekly Goals</CardTitle>
                      <p className="text-gray-600 text-sm">Track your progress across different sports</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <CircleProgress
                      sport="Running"
                      actual={weeklyDistances.RUNNING}
                      goal={weeklyGoals.RUNNING}
                      color="text-green-500"
                      icon={User}
                    />
                    <CircleProgress
                      sport="Cycling"
                      actual={weeklyDistances.CYCLING}
                      goal={weeklyGoals.CYCLING}
                      color="text-yellow-500"
                      icon={Bike}
                    />
                    <CircleProgress
                      sport="Swimming"
                      actual={weeklyDistances.SWIMMING}
                      goal={weeklyGoals.SWIMMING}
                      color="text-blue-500"
                      icon={Waves}
                    />
                  </div>
                  
                  {/* Summary stats */}
                  <div className="mt-8 pt-6 border-t border-gray-100">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-2xl font-bold text-purple-600">
                          {(weeklyDistances.RUNNING + weeklyDistances.CYCLING + weeklyDistances.SWIMMING).toFixed(1)}
                        </p>
                        <p className="text-sm text-gray-600">Total km this week</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-green-600">
                          {activities.filter(a => {
                            const date = new Date(a.startTime);
                            const { start, end } = getWeekRange();
                            return date >= start && date <= end;
                          }).length}
                        </p>
                        <p className="text-sm text-gray-600">Activities completed</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-blue-600">
                          {Math.round(((weeklyDistances.RUNNING + weeklyDistances.CYCLING + weeklyDistances.SWIMMING) / (weeklyGoals.RUNNING + weeklyGoals.CYCLING + weeklyGoals.SWIMMING)) * 100) || 0}%
                        </p>
                        <p className="text-sm text-gray-600">Weekly goal progress</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Personal Fitness Profile - Redesigned */}
              <Card className="shadow-lg border-0">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                      <User className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">Fitness Profile</CardTitle>
                      <p className="text-gray-600 text-sm">Your personalized training preferences</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {personalQuestions.map((item, index) => {
                      return (
                        <div key={index} className={`${colors.bg} ${colors.border} border rounded-2xl p-6 hover:shadow-lg hover:scale-[1.02] transition-all duration-300`}>
                          <div className="flex items-start gap-4">
                            <div className={`p-3 ${colors.iconBg} rounded-xl flex-shrink-0`}>
                              <div className={colors.icon}>
                                <item.icon className="w-5 h-5" />
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className={`font-bold ${colors.text} mb-3 text-sm leading-relaxed`}>
                                {item.question}
                              </h3>
                              <div className={`bg-white/70 backdrop-blur-sm ${colors.border} border rounded-xl px-4 py-3 shadow-sm`}>
                                <p className={`${colors.text} font-semibold text-sm`}>
                                  {item.answer}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {personalQuestions.length === 0 && (
                    <div className="text-center py-16">
                      <div className="bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                        <User className="w-12 h-12 text-purple-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-800 mb-3">Create Your Fitness Profile</h3>
                      <p className="text-gray-600 mb-8 max-w-md mx-auto">Complete our questionnaire to get personalized training recommendations tailored to your goals and fitness level.</p>
                      <Button 
                        onClick={handleUpdateAnswers}
                        className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-8 py-3 text-lg font-semibold"
                      >
                        <Edit className="w-5 h-5 mr-2" />
                        Start Questionnaire
                      </Button>
                    </div>
                  )}
                </CardContent>
                <CardFooter>
                  <div className="w-full relative group">
                    <Button 
                      className="w-full py-4 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                      onClick={handleUpdateAnswers}
                      disabled={isCheckingPlans}
                    >
                      {isCheckingPlans ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Checking...
                        </>
                      ) : (
                        <>
                          <Edit className="w-5 h-5 mr-2" />
                          Update Fitness Profile
                        </>
                      )}
                    </Button>
                    {!isPremium && hasActiveTrainingPlan && (
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-indigo-600 text-white text-xs px-3 py-2 rounded-lg shadow-lg z-20 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-indigo-600 rotate-45"></div>
                        <Crown className="w-3 h-3 inline mr-1" />
                        {planEndDate ? (
                          <>Premium feature - Available {new Date(planEndDate).toLocaleDateString()}</>
                        ) : (
                          <>Premium feature - Click to upgrade!</>
                        )}
                      </div>
                    )}
                  </div>
                </CardFooter>
              </Card>
            </div>

            {/* Right Column - Sidebar */}
            <div className="space-y-6">
              {/* Profile */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-6">
                    <div className="relative">
                      <Avatar className="w-24 h-24">
                        <AvatarImage
                          src={
                            userData?.profilePicture?.filepath
                              ? getProxiedImageUrl(
                                  userData?.profilePicture?.filepath
                                )
                              : null
                          }
                          referrerPolicy="no-referrer"
                          crossOrigin="anonymous"
                        />
                        <AvatarFallback className="text-2xl font-bold bg-gray-200">
                          {userData?.firstName?.charAt(0) || "D"}
                        </AvatarFallback>
                      </Avatar>

                      {/* Upload overlay when uploading */}
                      {isUploading && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                          <Loader2 className="w-6 h-6 text-white animate-spin" />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-1 items-start justify-center">
                      {/* User name */}
                      <div className="flex items-center gap-4">
                        <h1 className="text-2xl font-bold">
                          {userData?.firstName + " " + userData?.lastName ||
                            "User Name"}
                        </h1>
                      </div>
                      {/* Settings dropdown for password users */}
                      {userData?.authProviders?.some(
                        (auth) => auth.provider === "PASSWORD"
                      ) && (
                        <div className="mt-2">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-gray-600 hover:text-gray-900 w-full"
                                disabled={isUploading}
                                title="Profile settings"
                              >
                                {isUploading ? (
                                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                ) : (
                                  <Settings className="w-4 h-4 mr-2" />
                                )}
                                Settings
                                <ChevronDown className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-48">
                              <DropdownMenuItem
                                onClick={() =>
                                  document
                                    .getElementById("profile-upload")
                                    .click()
                                }
                                disabled={isUploading}
                                className="cursor-pointer"
                              >
                                <Camera className="w-4 h-4 mr-2" />
                                Change profile picture
                              </DropdownMenuItem>

                              {userData?.profilePicture?.filepath && (
                                <DropdownMenuItem
                                  onClick={handleDeleteClick}
                                  disabled={isUploading}
                                  variant="destructive"
                                  className="cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Remove profile picture
                                </DropdownMenuItem>
                              )}

                              <DropdownMenuSeparator />

                              <DropdownMenuItem
                                onClick={() => setShowChangePasswordModal(true)}
                                className="cursor-pointer"
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Change password
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>

                          {/* Hidden file input */}
                          <input
                            id="profile-upload"
                            type="file"
                            onChange={handleUpload}
                            accept="image/*"
                            className="hidden"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
              {/* Subscription Plan */}
              <Card>
                <CardHeader>
                  <CardTitle>Subscription plan</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-lg font-medium">
                      {userData?.subscription?.type === "PREMIUM" ? (
                        <div className="flex items-center gap-2">
                          <Crown className="w-5 h-5 text-yellow-500" />
                          <span>ADAPTIQ Premium</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Badge className="w-5 h-5 text-purple-600" />
                          <span>ADAPTIQ Free</span>
                        </div>
                      )}
                    </span>
                    {userData?.subscription?.type === "PREMIUM" &&
                      (userData?.subscription?.endDate ? (
                        <div className="flex items-center gap-2">
                          <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 rounded-full whitespace-nowrap">
                            Ends{" "}
                            {new Date(
                              userData.subscription.endDate
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      ) : (
                        <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">
                          Active
                        </span>
                      ))}
                  </div>

                  {userData?.subscription?.type === "PREMIUM" &&
                    userData?.subscription?.endDate && (
                      <p className="text-sm text-gray-500 mb-4">
                        You'll retain Premium access until the end of your
                        billing period.
                      </p>
                    )}

                  <Button
                    variant={
                      userData?.subscription?.type === "PREMIUM"
                        ? "outline"
                        : "default"
                    }
                    className="w-full"
                    onClick={async () => {
                      if (userData?.subscription?.type === "PREMIUM") {
                        try {
                          const url = await createPortalSession();
                          window.location.href = url;
                        } catch (error) {
                          toast.error("Failed to open subscription management");
                        }
                      } else {
                        navigate("/premium");
                      }
                    }}
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    {userData?.subscription?.type === "PREMIUM"
                      ? "Manage"
                      : "Upgrade"}
                  </Button>
                </div>
              </div>

              {/* Connected Apps */}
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
                  {userData?.authProviders?.some((auth) => auth.provider === "STRAVA") ? (
                    <div className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-orange-500 rounded flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.599h4.172L10.463 0l-7.519 13.828h4.172"/>
                          </svg>
                        </div>
                        <span className="font-medium text-orange-700 text-sm">STRAVA</span>
                      </div>
                      <Button variant="outline" size="sm" className="border-orange-200 text-orange-700 hover:bg-orange-100 text-xs px-2 py-1">
                        Disconnect
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between p-3 border-2 border-dashed border-gray-200 rounded-lg hover:border-orange-300 transition-colors">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-gray-100 rounded flex items-center justify-center">
                          <svg className="w-3 h-3 text-gray-400" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.599h4.172L10.463 0l-7.519 13.828h4.172"/>
                          </svg>
                        </div>
                        <span className="font-medium text-gray-600 text-sm">STRAVA</span>
                      </div>
                      <Button variant="outline" size="sm" className="text-orange-600 border-orange-200 hover:bg-orange-50 text-xs px-2 py-1">
                        Connect
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Awards */}
              <Card className="shadow-lg border-0">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Trophy className="w-5 h-5 text-yellow-600" />
                    </div>
                    <CardTitle className="text-lg">Achievements</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-2 gap-4">
                    {awards.map((award, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-center p-6 bg-gray-50 rounded-xl hover:bg-yellow-50 transition-all duration-200 cursor-pointer group"
                      >
                        <award.icon className={`w-10 h-10 ${award.color} group-hover:scale-110 transition-transform`} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Privacy Settings */}
              <Card className="shadow-lg border-0">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-indigo-100 rounded-lg">
                      <Shield className="w-4 h-4 text-indigo-600" />
                    </div>
                    <CardTitle className="text-base">Privacy</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between p-3 bg-gradient-to-br from-indigo-50 to-purple-100 border border-indigo-200 rounded-lg">
                    <div>
                      <p className="font-medium text-indigo-800 text-sm">Research Data</p>
                      <p className="text-xs text-indigo-600">Allow anonymous data for research</p>
                    </div>
                    <input type="checkbox" className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500" />
                  </div>
                </CardContent>
              </Card>

              {/* Delete Account */}
              <Card className="shadow-lg border-0 border-red-100">
                <CardContent className="p-6">
                  <div className="text-center mb-4">
                    <Trash2 className="w-8 h-8 text-red-500 mx-auto mb-2" />
                    <h3 className="font-semibold text-gray-800">Danger Zone</h3>
                    <p className="text-sm text-gray-600">Permanently delete your account</p>
                  </div>
                  <Button
                    variant="destructive"
                    className="w-full bg-red-500 hover:bg-red-600"
                    onClick={handleDeleteClick}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Account
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <Dialog open={showDeleteModal} onOpenChange={handleCancelDelete}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-red-500" />
                Delete Account
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to delete your account? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={handleCancelDelete}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteAccount}
                disabled={isUploading}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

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
              Update Questionnaire
            </h3>
            <p className="text-gray-600 mb-6">
              You currently have an active training plan
              {planEndDate
                ? ` ending ${new Date(planEndDate).toLocaleDateString()}`
                : ""}
              . Premium users can update their questionnaire answers anytime
              during their training plan, while free users need to wait until
              their current plan is completed.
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

      {/* Change Password Modal */}
      <Dialog
        open={showChangePasswordModal}
        onOpenChange={setShowChangePasswordModal}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Change Password
            </DialogTitle>
            <DialogDescription>
              Please enter your current password and choose a new one.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleChangePassword}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="current-password">Current Password</Label>
                <Input
                  id="current-password"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      currentPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowChangePasswordModal(false);
                  setPasswordForm({
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                  });
                }}
                disabled={isChangingPassword}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isChangingPassword}>
                {isChangingPassword ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Changing...
                  </>
                ) : (
                  "Change Password"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
