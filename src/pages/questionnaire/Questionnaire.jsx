import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import FitnessQuestion from '../../components/questionnaire/FitnessQuestion';
import WorkoutFrequencyQuestion from '../../components/questionnaire/WorkoutFrequencyQuestion';
import SpecialEventQuestion from '../../components/questionnaire/SpecialEventQuestion';
import EventDateQuestion from '../../components/questionnaire/EventDateQuestion';
import SportSelectionQuestion from '../../components/questionnaire/SportSelectionQuestion';
import HealthIssuesQuestion from '../../components/questionnaire/HealthIssuesQuestion';
import StravaConnection from '../../components/questionnaire/StravaConnection';
import CompletionScreen from '../../components/questionnaire/CompletionScreen';
import MainLayout from '../../components/layouts/MainLayout';
import questionnaireService from '../../services/questionnaireService';
import { useAuth } from '../../contexts/AuthContext';
//import { generateAndStoreTrainingPlan } from '../../services/trainingPlanService';
import TargetTimeRun from '../../components/questionnaire/targetTimeRun';
import TargetTimeCycling from '../../components/questionnaire/targetTimeCycling';
import TargetTimeSwim from '../../components/questionnaire/targetTimeSwim';
import TargetTimeTriathlon from '../../components/questionnaire/targetTimeTriathlon';
import { generateTrainingPlanWithAI } from '../../services/trainingPlanService';

// Custom toast function that also triggers loading screen removal
const showSuccessToastAndHideLoader = (message) => {
  // Show the toast
  toast.success(message);
  
  // At the exact same moment, hide the loading screen
  sessionStorage.setItem('hideLoadingScreen', 'true');
};

const showErrorToastAndHideLoader = (message) => {
  // Show the toast
  toast.error(message);
  
  // At the exact same moment, hide the loading screen
  sessionStorage.setItem('hideLoadingScreen', 'true');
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
  const { token, user } = useAuth();
  
  // Track current question number
  const [currentStep, setCurrentStep] = useState(1);
  
  // Store all questionnaire answers
  const [answers, setAnswers] = useState({});

  const [isSubmitting, setIsSubmitting] = useState(false);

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
        if (answers.specialEvent !== 'none') {
          newAnswers.eventDate = answer;
        } else {
          newAnswers.sportsToImprove = answer;
        }
        break;
      case 5:
        if (["marathon", "half-marathon", "running", "cycling", "swimming", "triathlon"].includes(answers.specialEvent)) {
          newAnswers.targetTime = answer;
        } else {
          newAnswers.targetTime = 0;
        }
        break;
      case 6:
        newAnswers.healthIssues = answer || 'none';
        break;
      case 7:
        newAnswers.stravaConnection = answer;
        break;
    }

    setAnswers(newAnswers);

    // Handle skip for now on event date (step 4, specialEvent !== 'none' and answer is null)
    if (currentStep === 4 && answers.specialEvent !== 'none' && answer === null) {
      try {
        setIsSubmitting(true);
        await questionnaireService.submitAnswers({ ...newAnswers, eventDate: null });
        toast.success('Your answers have been saved successfully!');
        setCurrentStep(prev => prev + 1); // Continue to next step without creating plan
      } catch (error) {
        console.error('Failed to submit questionnaire:', error);
        toast.error('Failed to save your answers. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // If this is the last question before completion, submit all answers
    if (currentStep === 7) {
      try {
        setIsSubmitting(true);
        await questionnaireService.submitAnswers(newAnswers);
        toast.success('Your answers have been saved successfully!');
        setCurrentStep(prev => prev + 1); // Move to completion screen without creating plan
      } catch (error) {
        console.error('Failed to submit questionnaire:', error);
        toast.error('Failed to save your answers. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    } else if (currentStep < 8) {
      setCurrentStep(prev => prev + 1);
    }
  };

  /**
   * Handles navigation to previous question
   * Preserves existing answers when going back
   */
  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleCreatePlanAndGoToDashboard = async () => {
    
    // Clear any existing sessionStorage data to ensure clean state
    sessionStorage.removeItem('trainingPlanStatus');
    sessionStorage.removeItem('hideLoadingScreen');
    
    // Navigate to dashboard immediately with a flag to show loading
    const targetUrl = '/dashboard?creating=true';
    navigate(targetUrl);
    
    // Start plan creation in the background
    try {
      await generateTrainingPlanWithAI({
        fitnessstatus: answers.fitnessStatus,
        workoutfrequency: answers.workoutFrequency,
        specialevent: answers.specialEvent,
        eventdate: answers.eventDate,
        sportstoimprove: answers.sportsToImprove,
        healthissues: answers.healthIssues,
        targettime: answers.targetTime,
        today: new Date().toISOString().split('T')[0],
        token
      });
      
      // At this exact moment, show toast and hide loading screen simultaneously
      showSuccessToastAndHideLoader('Your personalized training plan has been created!');
      
    } catch (error) {
      // At this exact moment, show error toast and hide loading screen simultaneously
      showErrorToastAndHideLoader('Failed to create your training plan. Please try again.');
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
        return <WorkoutFrequencyQuestion onNext={handleNext} onBack={handleBack} />;
      case 3:
        return <SpecialEventQuestion onNext={handleNext} onBack={handleBack} />;
      case 4:
        // Conditional rendering based on special event selection
        return answers.specialEvent !== 'none' ? (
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
            return <TargetTimeCycling onNext={handleNext} onBack={handleBack} />;
          case "swimming":
            return <TargetTimeSwim onNext={handleNext} onBack={handleBack} />;
          case "triathlon":
            return <TargetTimeTriathlon onNext={handleNext} onBack={handleBack} />;
          default:
            return <HealthIssuesQuestion onNext={handleNext} onBack={handleBack} />;
        }
      case 6:
        // If target time was asked, now ask health issues
        if (["marathon", "half-marathon", "running", "cycling", "swimming", "triathlon"].includes(answers.specialEvent)) {
          return <HealthIssuesQuestion onNext={handleNext} onBack={handleBack} />;
        } else {
          return <StravaConnection onNext={handleNext} onBack={handleBack} />;
        }
      case 7:
        // If target time was asked, now ask Strava connection
        if (["marathon", "half-marathon", "running", "cycling", "swimming", "triathlon"].includes(answers.specialEvent)) {
          return <StravaConnection onNext={handleNext} onBack={handleBack} />;
        } else {
          return <CompletionScreen onBack={handleBack} onProceed={handleCreatePlanAndGoToDashboard} />;
        }
      case 8:
        return <CompletionScreen onBack={handleBack} onProceed={handleCreatePlanAndGoToDashboard} />;
      default:
        return null;
    }
  };

  return (
    <MainLayout>
      <div className="py-12">
        {renderQuestion()}
      </div>
    </MainLayout>
  );
} 