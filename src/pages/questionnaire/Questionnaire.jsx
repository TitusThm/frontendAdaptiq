import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import FitnessQuestion from "../../components/questionnaire/FitnessQuestion";
import WorkoutFrequencyQuestion from "../../components/questionnaire/WorkoutFrequencyQuestion";
import SpecialEventQuestion from "../../components/questionnaire/SpecialEventQuestion";
import EventDateQuestion from "../../components/questionnaire/EventDateQuestion";
import SportSelectionQuestion from "../../components/questionnaire/SportSelectionQuestion";
import HealthIssuesQuestion from "../../components/questionnaire/HealthIssuesQuestion";
import StravaConnection from "../../components/questionnaire/StravaConnection";
import CompletionScreen from "../../components/questionnaire/CompletionScreen";
import MainLayout from "../../components/layouts/MainLayout";
import questionnaireService from "../../api/questionnaire/questionnaire";
import { useAuth } from "../../contexts/AuthContext";
//import { generateAndStoreTrainingPlan } from '../../services/trainingPlanService';
import TargetTimeRun from "../../components/questionnaire/targetTimeRun";
import TargetTimeCycling from "../../components/questionnaire/targetTimeCycling";
import TargetTimeSwim from "../../components/questionnaire/targetTimeSwim";
import TargetTimeTriathlon from "../../components/questionnaire/targetTimeTriathlon";
import { generateTrainingPlanWithAI } from "../../api/trainingsplan/trainingPlan";

// Custom toast function that also triggers loading screen removal
const showSuccessToastAndHideLoader = (message) => {
  toast.success(message);
  // At the same moment, hide the loading screen
  sessionStorage.setItem("hideLoadingScreen", "true");
};

const showErrorToastAndHideLoader = (message) => {
  toast.error(message);
  // At the same moment, hide the loading screen
  sessionStorage.setItem("hideLoadingScreen", "true");
};

/**
 * Main Questionnaire Component
 *
 * This component manages the fitness questionnaire flow, which collects user information
 * to create personalized training plans. It handles:
 * 1. Question sequence and navigation
 * 2. Answer state management
 * 3. Conditional question rendering
 * 4. Answer submission
 *
 * Question Flow:
 * 1. Fitness Status (FitnessQuestion)
 * 2. Workout Frequency (WorkoutFrequencyQuestion)
 * 3. Special Event (SpecialEventQuestion)
 * 4a. Event Date (EventDateQuestion) - if special event selected
 * 4b. Sports to Improve (SportsQuestion) - if no special event
 * 5. Health Issues (HealthIssuesQuestion)
 * 6. Strava Connection (StravaQuestion)
 */
export default function Questionnaire() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Track current question number
  const [currentStep, setCurrentStep] = useState(1);

  // Store all questionnaire answers
  const [answers, setAnswers] = useState({});
  const [showStravaLoading, setShowStravaLoading] = useState(false);

  // Load answers from sessionStorage on component mount
  useEffect(() => {
    const savedAnswers = sessionStorage.getItem("questionnaireAnswers");
    if (savedAnswers) {
      try {
        const parsedAnswers = JSON.parse(savedAnswers);

        setAnswers(parsedAnswers);
      } catch (error) {
        console.error("Failed to parse saved answers:", error);
      }
    }
  }, []);

  // Save answers to sessionStorage whenever they change
  useEffect(() => {
    if (Object.keys(answers).length > 0) {
      sessionStorage.setItem("questionnaireAnswers", JSON.stringify(answers));
    }
  }, [answers]);

  // Check for URL parameters when component mounts (returning from Strava)
  useEffect(() => {
    const step = searchParams.get("step");
    const stravaStatus = searchParams.get("strava");

    if (step === "completion") {
      // Go to completion screen first
      setCurrentStep(8);

      // Show loading popup overlay
      setShowStravaLoading(true);

      // User is returning from Strava connection
      const stravaConnected = stravaStatus === "connected";

      // Load the saved answers from sessionStorage
      const savedAnswers = sessionStorage.getItem("questionnaireAnswers");
      let currentAnswers = {};

      if (savedAnswers) {
        try {
          currentAnswers = JSON.parse(savedAnswers);
        } catch (error) {
          console.error(
            "Failed to parse saved answers on Strava return:",
            error
          );
        }
      }

      // Update answers to include Strava connection status
      const updatedAnswers = {
        ...currentAnswers,
        stravaConnection: { connected: stravaConnected },
      };
      setAnswers(updatedAnswers);

      // Submit all answers to database since we bypassed the normal flow
      const submitAnswersAsync = async () => {
        try {
          await questionnaireService.submitAnswers(updatedAnswers);

          // Clear the saved answers after successful submission
          sessionStorage.removeItem("questionnaireAnswers");

          // Hide loading popup and show success/error toast after brief delay
          setTimeout(() => {
            setShowStravaLoading(false);
            if (stravaConnected) {
              toast.success("Successfully connected to Strava!");
            } else {
              toast.error("Failed to connect to Strava");
            }
          }, 1500);
        } catch (error) {
          console.error(
            "Failed to submit questionnaire answers after Strava return:",
            error
          );
          setShowStravaLoading(false);
          toast.error("Failed to save your answers. Please try again.");
        }
      };

      // Submit answers to database
      submitAnswersAsync();

      // Clear URL parameters
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  /**
   * Handles progression to next question and stores answers
   *
   * This function:
   * 1. Stores the current question's answer
   * 2. Determines the next question based on previous answers
   * 3. Updates the current step
   *
   * @param {any} answer - The user's answer to the current question
   */
  const handleNext = async (answer) => {
    // Build the new answers object
    const newAnswers = { ...answers };
    switch (currentStep) {
      case 1:
        newAnswers.fitnessStatus = answer;
        break;
      case 2:
        newAnswers.workoutFrequency = answer;
        break;
      case 3:
        newAnswers.specialEvent = answer;
        break;
      case 4:
        if (answers.specialEvent !== "none") {
          newAnswers.eventDate = answer;
        } else {
          newAnswers.sportsToImprove = answer;
        }
        break;
      case 5:
        if (
          [
            "marathon",
            "half-marathon",
            "running",
            "cycling",
            "swimming",
            "triathlon",
          ].includes(answers.specialEvent)
        ) {
          // Special event path: Target time question
          newAnswers.targetTime = answer;
        } else {
          // Sports to improve path: Health Issues question
          newAnswers.healthIssues = answer || "none";
          newAnswers.targetTime = "none"; // Set default target time as string
        }
        break;
      case 6:
        // Check what question is actually being shown
        if (
          [
            "marathon",
            "half-marathon",
            "running",
            "cycling",
            "swimming",
            "triathlon",
          ].includes(answers.specialEvent)
        ) {
          // Special event path: Health Issues question
          newAnswers.healthIssues = answer || "none";
        } else {
          // Sports to improve path: Strava Connection question
          newAnswers.stravaConnection = answer;
        }
        break;
      case 7:
        // Check what question is actually being shown
        if (
          [
            "marathon",
            "half-marathon",
            "running",
            "cycling",
            "swimming",
            "triathlon",
          ].includes(answers.specialEvent)
        ) {
          // Special event path: Strava Connection question
          newAnswers.stravaConnection = answer;
        } else {
          // Sports to improve path: This is completion screen, no answer to save
          // The completion screen doesn't call handleNext, so this shouldn't be reached
        }
        break;
    }

    setAnswers(newAnswers);

    // Handle skip for now on event date (step 4, specialEvent !== 'none' and answer is null)
    if (
      currentStep === 4 &&
      answers.specialEvent !== "none" &&
      answer === null
    ) {
      try {
        await questionnaireService.submitAnswers({
          ...newAnswers,
          eventDate: null,
        });
        toast.success("Your answers have been saved successfully!");
        setCurrentStep((prev) => prev + 1); // Continue to next step without creating plan
      } catch (error) {
        console.error("Failed to submit questionnaire:", error);
        toast.error("Failed to save your answers. Please try again.");
      }
      return;
    }

    // If this is the last question before completion, submit all answers
    // Check what the actual last question is for each path
    const isLastQuestionBeforeCompletion = () => {
      if (
        [
          "marathon",
          "half-marathon",
          "running",
          "cycling",
          "swimming",
          "triathlon",
        ].includes(answers.specialEvent)
      ) {
        // Special event path: last question is Strava Connection at step 7
        return currentStep === 7;
      } else {
        // Sports to improve path: last question is Strava Connection at step 6
        return currentStep === 6;
      }
    };

    if (isLastQuestionBeforeCompletion()) {
      try {
        await questionnaireService.submitAnswers(newAnswers);
        toast.success("Your answers have been saved successfully!");
        setCurrentStep((prev) => prev + 1); // Move to completion screen without creating plan
      } catch (error) {
        console.error("Failed to submit questionnaire:", error);
        toast.error("Failed to save your answers. Please try again.");
      }
    } else if (currentStep < 8) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  /**
   * Handles navigation to previous question
   * Preserves existing answers when going back
   */
  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleCreatePlanAndGoToDashboard = async () => {
    // Clear any existing sessionStorage data to ensure clean state
    sessionStorage.removeItem("trainingPlanStatus");
    sessionStorage.removeItem("hideLoadingScreen");

    // Navigate to dashboard immediately with a flag to show loading
    const targetUrl = "/dashboard?creating=true";
    navigate(targetUrl);

    // Start plan creation in the background
    try {
      // Prepare training plan data based on the current plan type
      const trainingPlanData = {
        fitnessstatus: answers.fitnessStatus,
        workoutfrequency: answers.workoutFrequency,
        specialevent: answers.specialEvent,
        healthissues: answers.healthIssues,
        today: new Date().toISOString().split("T")[0],
        token,
      };

      // Only include relevant data based on plan type
      if (answers.specialEvent && answers.specialEvent !== "none") {
        // Special event plan - include event date and target time
        trainingPlanData.eventdate = answers.eventDate;
        trainingPlanData.targettime = answers.targetTime;
        trainingPlanData.sportstoimprove = "none"; // Not relevant for special events
      } else {
        // General fitness plan - include sports to improve
        trainingPlanData.eventdate = null; // Not relevant for general fitness
        trainingPlanData.sportstoimprove = answers.sportsToImprove;
        trainingPlanData.targettime = "none"; // Not relevant for general fitness
      }

      await generateTrainingPlanWithAI(trainingPlanData);

      // At this exact moment, show toast and hide loading screen simultaneously
      showSuccessToastAndHideLoader(
        "Your personalized training plan has been created!"
      );
    } catch (error) {
      // At this exact moment, show error toast and hide loading screen simultaneously
      console.error("Failed to create training plan:", error);
      showErrorToastAndHideLoader(
        "Failed to create your training plan. Please try again."
      );
    }
  };

  /**
   * Renders the appropriate question component based on current step
   * and previous answers
   *
   * @returns {JSX.Element} The question component to render
   */
  const renderQuestion = () => {
    switch (currentStep) {
      case 1:
        return <FitnessQuestion onNext={handleNext} />;
      case 2:
        return (
          <WorkoutFrequencyQuestion onNext={handleNext} onBack={handleBack} />
        );
      case 3:
        return <SpecialEventQuestion onNext={handleNext} onBack={handleBack} />;
      case 4:
        return answers.specialEvent !== "none" ? (
          <EventDateQuestion onNext={handleNext} onBack={handleBack} />
        ) : (
          <SportSelectionQuestion onNext={handleNext} onBack={handleBack} />
        );
      case 5:
        // Show target time question for special event types
        switch (answers.specialEvent) {
          case "marathon":
            return <TargetTimeRun onNext={handleNext} onBack={handleBack} />;
          case "half-marathon":
            return <TargetTimeRun onNext={handleNext} onBack={handleBack} />;
          case "running":
            return <TargetTimeRun onNext={handleNext} onBack={handleBack} />;
          case "cycling":
            return (
              <TargetTimeCycling onNext={handleNext} onBack={handleBack} />
            );
          case "swimming":
            return <TargetTimeSwim onNext={handleNext} onBack={handleBack} />;
          case "triathlon":
            return (
              <TargetTimeTriathlon onNext={handleNext} onBack={handleBack} />
            );
          default:
            // Sports to improve path: Health Issues question
            return (
              <HealthIssuesQuestion onNext={handleNext} onBack={handleBack} />
            );
        }
      case 6:
        // If target time was asked, now ask health issues
        if (
          [
            "marathon",
            "half-marathon",
            "running",
            "cycling",
            "swimming",
            "triathlon",
          ].includes(answers.specialEvent)
        ) {
          return (
            <HealthIssuesQuestion onNext={handleNext} onBack={handleBack} />
          );
        } else {
          // Sports to improve path: Strava Connection question
          return <StravaConnection onNext={handleNext} onBack={handleBack} />;
        }
      case 7:
        // If target time was asked, now ask Strava connection
        if (
          [
            "marathon",
            "half-marathon",
            "running",
            "cycling",
            "swimming",
            "triathlon",
          ].includes(answers.specialEvent)
        ) {
          return <StravaConnection onNext={handleNext} onBack={handleBack} />;
        } else {
          // Sports to improve path: Completion screen
          return (
            <CompletionScreen
              onBack={handleBack}
              onProceed={handleCreatePlanAndGoToDashboard}
            />
          );
        }
      case 8:
        return (
          <CompletionScreen
            onBack={handleBack}
            onProceed={handleCreatePlanAndGoToDashboard}
          />
        );
      default:
        return null;
    }
  };

  return (
    <MainLayout>
      <div className="py-12">
        {renderQuestion()}

        {/* Strava Loading Popup Overlay */}
        {showStravaLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-10 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg border border-gray-300 p-4 flex flex-col items-center space-y-3 max-w-xs">
              <div className="relative">
                <div className="w-6 h-6 border-2 border-orange-200 rounded-full"></div>
                <div className="absolute top-0 left-0 w-6 h-6 border-2 border-orange-500 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <div className="text-center">
                <p className="text-xs font-medium text-gray-700">
                  Processing Strava Connection
                </p>
                <p className="text-[10px] text-gray-500 mt-1">
                  Saving your data...
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
