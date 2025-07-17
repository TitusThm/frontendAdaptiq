import { useCallback, useEffect, useState } from "react";
import {
  getUser,
  deleteAccount,
  updateNotificationSetting,
} from "@/api/user/user";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { isPremiumUser } from "@/utils/premiumHelper";
import { getTrainingPlans } from "@/api/trainingsplan/trainingPlan";
import { getUserWeeklyGoals } from "@/api/weeklyGoals/weeklyGoalsService";
import { changePassword, validateCurrentPassword } from "@/api/auth/auth";
import { getAchievements } from "@/api/achievement/achievements";

import ProfileHeader from "@/components/profile/ProfileHeader";
import WeeklyGoals from "@/components/profile/WeeklyGoals";
import FitnessProfile from "@/components/profile/FitnessProfile";
import SubscriptionPlan from "@/components/profile/SubscriptionPlan";
import ConnectedApps from "@/components/profile/ConnectedApps";
import Achievements from "@/components/profile/Achievements";
import ProfileSettings from "@/components/profile/ProfileSettings";
import DeleteAccount from "@/components/profile/DeleteAccount";
import DeleteModal from "@/components/profile/DeleteModal";
import PremiumModal from "@/components/profile/PremiumModal";
import ChangePasswordModal from "@/components/profile/ChangePasswordModal";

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

  // Modal states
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
  const [isUpdatingPrivacy] = useState(false);
  const [achievements, setAchievements] = useState([]);
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [isUpdatingNotification, setIsUpdatingNotification] = useState(false);

  // Check if user is premium using helper utility
  const isPremium = isPremiumUser(userData);

  // Fetch achievements
  const fetchAchievements = useCallback(async () => {
    try {
      const response = await getAchievements();
      if (response.success) {
        setAchievements(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch achievements:", error);
      toast.error("Failed to load achievements");
    }
  }, [setAchievements]);

  // Fetch user answers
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

  // Check if user has active training plan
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

  // Fetch weekly goals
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

  // Fetch user data
  const fetchUserData = useCallback(async () => {
    try {
      const data = await getUser();
      setUserData(data);
      setNotificationEnabled(data.notifications);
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

  // Fetch user data and achievements
  useEffect(() => {
    if (authUser) {
      setIsLoading(true);
      Promise.all([fetchAchievements(), fetchUserData()]).finally(() => {
        setIsLoading(false);
      });
    }
  }, [authUser, fetchAchievements, fetchUserData]);

  // Handle delete account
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
    sessionStorage.removeItem("questionnaireAnswers");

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

  // Handle privacy change
  const handlePrivacyChange = (privacy) => {
    setUserData((prev) => ({
      ...prev,
      privacy: privacy,
    }));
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
          <ProfileHeader
            userData={userData}
            isUploading={isUploading}
            setIsUploading={setIsUploading}
            onUserDataUpdate={fetchUserData}
            onShowChangePasswordModal={() => setShowChangePasswordModal(true)}
          />

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Left Column*/}
            <div className="xl:col-span-2 space-y-6">
              <WeeklyGoals weeklyGoalsData={weeklyGoalsData} />

              <FitnessProfile
                personalQuestions={personalQuestions}
                onUpdateAnswers={handleUpdateAnswers}
                isCheckingPlans={isCheckingPlans}
                isPremium={isPremium}
                hasActiveTrainingPlan={hasActiveTrainingPlan}
                planEndDate={planEndDate}
              />
            </div>

            {/* Right Column  */}
            <div className="space-y-6">
              <SubscriptionPlan userData={userData} />

              <ConnectedApps userData={userData} />

              <Achievements achievements={achievements} />

              <ProfileSettings
                userData={userData}
                isUpdatingPrivacy={isUpdatingPrivacy}
                handlePrivacyChange={handlePrivacyChange}
                notificationEnabled={notificationEnabled}
                isUpdatingNotification={isUpdatingNotification}
                handleNotificationChange={handleNotificationChange}
                isPremium={isPremium}
                hasActiveTrainingPlan={hasActiveTrainingPlan}
              />

              <DeleteAccount
                onDeleteClick={handleDeleteClick}
                userData={userData}
              />
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <DeleteModal
        isOpen={showDeleteModal}
        onClose={handleCancelDelete}
        onConfirm={handleDeleteAccount}
        isDeleting={isUploading}
      />

      <PremiumModal
        isOpen={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
        onUpgrade={() => {
          setShowPremiumModal(false);
          navigate("/premium");
        }}
        trigger={premiumModalTrigger}
        planEndDate={planEndDate}
      />

      <ChangePasswordModal
        isOpen={showChangePasswordModal}
        onClose={() => setShowChangePasswordModal(false)}
        onSubmit={handleChangePassword}
        passwordForm={passwordForm}
        setPasswordForm={setPasswordForm}
        isChangingPassword={isChangingPassword}
      />
    </div>
  );
}
