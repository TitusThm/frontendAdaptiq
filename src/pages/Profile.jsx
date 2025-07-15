import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { useCallback, useEffect, useState } from "react";
import {
  getProxiedImageUrl,
  getUser,
  handleFileUpload,
  deleteProfilePicture,
  deleteAccount,
  createPortalSession,
  updateNotificationSetting,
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
  Zap,
  Waves,
  Bike,
  User,
  Edit,
  Shield,
  Trash2,
  Activity,
  Settings,
  Loader2,
  Crown,
  Badge,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { isPremiumUser, PREMIUM_FEATURES } from "@/utils/premiumHelper";
import { getTrainingPlans } from "@/services/trainingPlanService";
import * as LucideIcons from "lucide-react";
import { getUserWeeklyGoals } from "@/services/weeklyGoalsService";
import { changePassword, validateCurrentPassword } from "@/api/auth/auth";
import { Label } from "@/components/ui/label";
import { getAchievements } from "@/api/achievement/achievements";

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
    eventDate: "Eventdate",
    targetTime: "Targettime",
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

  // Handle eventDate formatting
  if (
    question === "eventDate" &&
    typeof answer === "string" &&
    answer.includes("T")
  ) {
    try {
      const date = new Date(answer);
      const day = date.getDate().toString().padStart(2, "0");
      const month = date.toLocaleDateString("en-US", { month: "short" });
      const year = date.getFullYear();
      return `${day} ${month} ${year}`;
    } catch {
      return answer;
    }
  }

  // Handle capitalization for specific answers
  if (answer === "beginner") {
    return "Beginner";
  }
  if (answer === "marathon") {
    return "Marathon";
  }
  if (answer === "intermediate") {
    return "Intermediate";
  }
  if (answer === "advanced") {
    return "Advanced";
  }
  if (answer === "triathlon") {
    return "Triathlon";
  }
  if (answer === "half-marathon") {
    return "Half-Marathon";
  }

  // Handle event date formatting for fitness goals
  if (
    question === "specialEvent" &&
    typeof answer === "string" &&
    answer.includes("2025-07-20")
  ) {
    try {
      const date = new Date(answer);
      const day = date.getDate().toString().padStart(2, "0");
      const month = date.toLocaleDateString("en-US", { month: "short" });
      const year = date.getFullYear();
      return `Triathlon - ${day} ${month} ${year}`;
    } catch {
      return answer;
    }
  }

  // Handle target time for fitness goals
  if (question === "specialEvent" && answer === "3") {
    return "Target time: 3 hours";
  }

  // Handle Strava connection status
  if (question === "stravaConnection") {
    try {
      const parsed = JSON.parse(answer);
      return parsed.connected ? "Connected" : "Not Connected";
    } catch {
      // If it's not JSON, check if it contains "connected"
      if (answer.includes("connected")) {
        return answer.includes("true") ? "Connected" : "Not Connected";
      }
      return "Not Connected";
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
  const [weeklyGoalsData, setWeeklyGoalsData] = useState({
    goals: { RUNNING: 0, CYCLING: 0, SWIMMING: 0, MULTI_SPORT: 0 },
    completed: { RUNNING: 0, CYCLING: 0, SWIMMING: 0, MULTI_SPORT: 0 },
    progress: { RUNNING: 0, CYCLING: 0, SWIMMING: 0, MULTI_SPORT: 0 },
    totalSessions: 0,
    completedSessions: 0,
  });
  const navigate = useNavigate();
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [isUpdatingPrivacy, setIsUpdatingPrivacy] = useState(false);
  const [achievements, setAchievements] = useState([]);
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [isUpdatingNotification, setIsUpdatingNotification] = useState(false);

  // Check if user is premium using helper utility
  const isPremium = isPremiumUser(userData);

  const fetchAchievements = async () => {
    try {
      const response = await getAchievements();
      if (response.success) {
        setAchievements(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch achievements:", error);
      toast.error("Failed to load achievements");
    }
  };

  const fetchUserAnswers = useCallback(async () => {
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
  }, [setUserAnswers]);

  const checkActiveTrainingPlan = useCallback(async () => {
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
  }, [setHasActiveTrainingPlan, setPlanEndDate, setIsCheckingPlans]);

  const fetchWeeklyGoals = useCallback(async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (token) {
        const data = await getUserWeeklyGoals(token);
        setWeeklyGoalsData(data);
      }
    } catch (error) {
      console.error("Failed to fetch weekly goals:", error);
      // Keep default values if fetch fails
    }
  }, [setWeeklyGoalsData]);

  const fetchUserData = useCallback(async () => {
    try {
      const data = await getUser();
      setUserData(data);
      await fetchUserAnswers();
      await checkActiveTrainingPlan();
      await fetchWeeklyGoals();
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [
    setUserData,
    fetchUserAnswers,
    checkActiveTrainingPlan,
    fetchWeeklyGoals,
    setIsLoading,
  ]);

  useEffect(() => {
    if (authUser) {
      setIsLoading(true);
      Promise.all([fetchAchievements(), fetchUserData()]).finally(() => {
        setIsLoading(false);
      });
    }
  }, [authUser, fetchUserData]);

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
    // Clear any existing questionnaire answers to ensure fresh start
    sessionStorage.removeItem('questionnaireAnswers');
    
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

  const handlePrivacyChange = async (checked) => {
    if (isUpdatingPrivacy) return;

    setIsUpdatingPrivacy(true);
    try {
      const response = await fetch("http://localhost:3000/user/privacy", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ privacy: checked }),
      });

      if (!response.ok) {
        throw new Error("Failed to update privacy setting");
      }

      const data = await response.json();

      // Update local user data
      setUserData((prev) => ({
        ...prev,
        privacy: data.privacy,
      }));

      toast.success("Privacy setting updated successfully");
    } catch (error) {
      console.error("Failed to update privacy setting:", error);
      toast.error("Failed to update privacy setting");
    } finally {
      setIsUpdatingPrivacy(false);
    }
  };

  // Update notification setting
  const handleNotificationChange = async (checked) => {
    if (isUpdatingNotification) return;
    // Protect for free users with active plan
    if (!isPremium && hasActiveTrainingPlan) {
      setPremiumModalTrigger("notifications");
      setShowPremiumModal(true);
      return;
    }
    setIsUpdatingNotification(true);
    try {
      await updateNotificationSetting(checked);
      setNotificationEnabled(checked);
      toast.success(
        checked ? "Notifications enabled" : "Notifications disabled"
      );
    } catch {
      toast.error("Failed to update notification setting");
    } finally {
      setIsUpdatingNotification(false);
    }
  };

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
                transition: "stroke-dashoffset 0.5s ease-in-out",
              }}
            />
          </svg>
          {/* Icon and percentage in center */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Icon
              className={`w-8 h-8 mb-1 ${color.replace("text-", "text-")}`}
            />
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

  // Transform answers into the format needed for display
  const personalQuestions = userAnswers
    .filter((answer) => answer.question !== "stravaConnection")
    .map((answer) => ({
      question: formatQuestionText(answer.question),
      answer: formatAnswer(answer.question, answer.answer),
      answers:
        answer.question === "sportsToImprove"
          ? formatAnswer(answer.question, answer.answer)
          : null,
      color: "bg-purple-600",
    }));

  return (
    <div className="min-h-screen bg-gray-50">
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
        </div>
      ) : (
        <div className="container mx-auto p-4 sm:p-6 max-w-7xl pb-16 sm:pb-12">
          {/* Profile Header */}
          <div className="mb-6 py-8">
            <div className="flex items-center justify-center">
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-4">
                  <Avatar className="w-32 h-32 border-4 border-purple-200 shadow-lg">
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
                {userData?.authProviders?.some(
                  (auth) => auth.provider === "PASSWORD"
                ) && (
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
                        onClick={() =>
                          document.getElementById("profile-upload-top").click()
                        }
                        disabled={isUploading}
                        className="cursor-pointer"
                      >
                        <Camera className="w-4 h-4 mr-2" />
                        Change profile picture
                      </DropdownMenuItem>
                      {userData?.profilePicture?.filepath && (
                        <DropdownMenuItem
                          onClick={handleDeleteProfilePicture}
                          disabled={isUploading}
                          className="cursor-pointer text-red-600"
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
                )}
                <input
                  id="profile-upload-top"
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
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Activity className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">Weekly Goals</CardTitle>
                        <p className="text-gray-600 text-sm">
                          Track your progress across different sports
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {/* Removed edit/save buttons as per edit hint */}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-8">
                  {/* Removed isEditingGoals block as per edit hint */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <CircleProgress
                      sport="Running"
                      actual={weeklyGoalsData.completed.RUNNING}
                      goal={weeklyGoalsData.goals.RUNNING}
                      color="text-green-500"
                      icon={User}
                    />
                    <CircleProgress
                      sport="Cycling"
                      actual={weeklyGoalsData.completed.CYCLING}
                      goal={weeklyGoalsData.goals.CYCLING}
                      color="text-yellow-500"
                      icon={Bike}
                    />
                    <CircleProgress
                      sport="Swimming"
                      actual={weeklyGoalsData.completed.SWIMMING}
                      goal={weeklyGoalsData.goals.SWIMMING}
                      color="text-blue-500"
                      icon={Waves}
                    />
                    <CircleProgress
                      sport="Multi-Sport"
                      actual={weeklyGoalsData.completed.MULTI_SPORT}
                      goal={weeklyGoalsData.goals.MULTI_SPORT}
                      color="text-purple-500"
                      icon={Trophy}
                    />
                  </div>

                  {/* Summary stats */}
                  <div className="mt-8 pt-6 border-t border-gray-100">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-2xl font-bold text-purple-600">
                          {(
                            weeklyGoalsData.completed.RUNNING +
                            weeklyGoalsData.completed.CYCLING +
                            weeklyGoalsData.completed.SWIMMING +
                            weeklyGoalsData.completed.MULTI_SPORT
                          ).toFixed(1)}
                        </p>
                        <p className="text-sm text-gray-600">
                          Completed km this week
                        </p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-green-600">
                          {weeklyGoalsData.completedSessions}
                        </p>
                        <p className="text-sm text-gray-600">
                          Sessions completed this week
                        </p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-blue-600">
                          {weeklyGoalsData.totalSessions > 0
                            ? Math.round(
                                (weeklyGoalsData.completedSessions /
                                  weeklyGoalsData.totalSessions) *
                                  100
                              )
                            : 0}
                          %
                        </p>
                        <p className="text-sm text-gray-600">
                          Training plan progress this week
                        </p>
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
                      <p className="text-gray-600 text-sm">
                        Your personalized training preferences
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {personalQuestions.map((item, index) => {
                      return (
                        <div
                          key={index}
                          className="bg-gradient-to-br from-indigo-50 to-purple-100 border-indigo-200 border rounded-2xl p-6 hover:shadow-lg hover:scale-[1.02] transition-all duration-300"
                        >
                          <div className="flex items-start gap-4">
                            <div className="p-3 bg-indigo-100 rounded-xl flex-shrink-0">
                              <div className="text-indigo-600">
                                <User className="w-5 h-5" />
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-indigo-800 mb-3 text-sm leading-relaxed">
                                {item.question}
                              </h3>
                              <div className="bg-white/70 backdrop-blur-sm border-indigo-200 border rounded-xl px-4 py-3 shadow-sm">
                                <p className="text-indigo-800 font-semibold text-sm">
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
                      <h3 className="text-2xl font-bold text-gray-800 mb-3">
                        Create Your Fitness Profile
                      </h3>
                      <p className="text-gray-600 mb-8 max-w-md mx-auto">
                        Complete our questionnaire to get personalized training
                        recommendations tailored to your goals and fitness
                        level.
                      </p>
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
                      className={"w-full"}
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
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-purple-600 text-white text-xs px-3 py-2 rounded-lg shadow-lg z-20 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-purple-600 rotate-45"></div>
                        <Crown className="w-3 h-3 inline mr-1" />
                        {planEndDate ? (
                          <>
                            Premium feature - Available{" "}
                            {new Date(planEndDate).toLocaleDateString()}
                          </>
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
              {/* Subscription Plan */}
              <Card>
                <CardHeader>
                  <CardTitle>Subscription Management</CardTitle>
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
                          console.error(
                            "Failed to open subscription management:",
                            error
                          );
                          toast.error("Failed to open subscription management");
                        }
                      } else {
                        navigate("/premium");
                      }
                    }}
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    {userData?.subscription?.type === "PREMIUM"
                      ? "Manage subscription"
                      : "Upgrade to Premium"}
                  </Button>
                </CardContent>
              </Card>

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
                  {userData?.authProviders?.some(
                    (auth) => auth.provider === "STRAVA"
                  ) ? (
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
                          <span className="font-semibold text-gray-800 text-sm">
                            STRAVA
                          </span>
                          <p className="text-xs text-gray-600">
                            Activity tracking enabled
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium text-green-700">
                          Connected
                        </span>
                      </div>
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
                        onClick={() => {
                          window.location.href =
                            "https://www.strava.com/oauth/authorize?client_id=121356&response_type=code&redirect_uri=http://localhost:5173/strava/callback&approval_prompt=auto&scope=activity:read_all";
                        }}
                      >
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
                    {achievements.length > 0 ? (
                      achievements.map((achievement, index) => {
                        const IconComponent =
                          LucideIcons[achievement.icon] || Trophy;
                        return (
                          <div
                            key={index}
                            className="flex items-center justify-center p-4 bg-gray-50 rounded-lg group relative"
                            title={achievement.name}
                          >
                            <IconComponent className="w-8 h-8 text-purple-600" />
                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                              {achievement.name}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="col-span-2 text-center text-gray-500 py-4">
                        No achievements yet
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Settings */}
              <Card className="shadow-lg border-0">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-gray-100 rounded-lg">
                      <Settings className="w-4 h-4 text-gray-600" />
                    </div>
                    <CardTitle className="text-base">Settings</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-2 space-y-4">
                  {/* Privacy Toggle */}
                  <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
                    <div>
                      <p className="font-medium text-gray-800 text-sm">
                        Research Data
                      </p>
                      <p className="text-xs text-gray-500">
                        Allow anonymous data for research
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-gray-600 rounded focus:ring-gray-400"
                      checked={userData?.privacy || false}
                      onChange={(e) => handlePrivacyChange(e.target.checked)}
                      disabled={isUpdatingPrivacy}
                    />
                  </div>
                  {/* Notification Toggle */}
                  <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
                    <div>
                      <p className="font-medium text-gray-800 text-sm">
                        Email Notifications
                      </p>
                      <p className="text-xs text-gray-500">
                        Receive updates about your training and achievements
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-400"
                      checked={notificationEnabled}
                      onChange={(e) =>
                        handleNotificationChange(e.target.checked)
                      }
                      disabled={isUpdatingNotification}
                    />
                  </div>
                  {/* Premium warning for notifications */}
                  {!isPremium && hasActiveTrainingPlan && (
                    <div className="mt-2 text-xs text-blue-700 bg-blue-50 rounded px-2 py-1">
                      <Crown className="w-3 h-3 inline mr-1" />
                      Premium required to enable notifications during an active
                      plan
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Delete Account */}
              <Card className="shadow-lg border-0 border-red-100">
                <CardContent className="p-6">
                  <div className="text-center mb-4">
                    <Trash2 className="w-8 h-8 text-red-500 mx-auto mb-2" />
                    <h3 className="font-semibold text-gray-800">Danger Zone</h3>
                    <p className="text-sm text-gray-600">
                      Permanently delete your account
                    </p>
                  </div>
                  {userData?.subscription?.type === "PREMIUM" && !userData?.subscription?.endDate ? (
                    <>
                      <p className="text-sm text-amber-600 mb-4 text-center">
                        Please cancel your premium subscription before deleting your account. You can do this in the subscription management section above.
                      </p>
                      <Button
                        variant="destructive"
                        className="w-full bg-red-500 hover:bg-red-600 opacity-50 cursor-not-allowed"
                        disabled={true}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Account
                      </Button>
                    </>
                  ) : (
                    <>
                      {userData?.subscription?.type === "PREMIUM" && userData?.subscription?.endDate && (
                        <p className="text-sm text-gray-600 mb-4 text-center">
                          Your premium subscription will remain active until {new Date(userData.subscription.endDate).toLocaleDateString()}. You can delete your account now, but you won't receive a refund for the remaining subscription period.
                        </p>
                      )}
                      <Button
                        variant="destructive"
                        className="w-full bg-red-500 hover:bg-red-600"
                        onClick={handleDeleteClick}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Account
                      </Button>
                    </>
                  )}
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
                Are you sure you want to delete your account? This action cannot
                be undone.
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
              {premiumModalTrigger === "notifications"
                ? "Enable Notifications"
                : "Update Questionnaire"}
            </h3>
            <p className="text-gray-600 mb-6">
              {premiumModalTrigger === "notifications"
                ? `You currently have an active training plan${
                    planEndDate
                      ? ` ending ${new Date(planEndDate).toLocaleDateString()}`
                      : ""
                  }.` +
                  " Premium users can enable notifications anytime during their training plan, while free users need to wait until their current plan is completed."
                : `You currently have an active training plan${
                    planEndDate
                      ? ` ending ${new Date(planEndDate).toLocaleDateString()}`
                      : ""
                  }.` +
                  " Premium users can update their questionnaire answers anytime during their training plan, while free users need to wait until their current plan is completed."}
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
