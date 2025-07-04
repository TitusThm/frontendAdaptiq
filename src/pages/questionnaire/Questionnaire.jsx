import { useState } from 'react';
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
  const [planLoading, setPlanLoading] = useState(false); // <-- new state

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
        setPlanLoading(true); // <-- show loading overlay
        // Start plan creation in the background (don't await)
        console.log('Token before generating plan:', token);
        generateTrainingPlanWithAI({
          fitnessstatus: newAnswers.fitnessStatus,
          workoutfrequency: newAnswers.workoutFrequency,
          specialevent: newAnswers.specialEvent,
          eventdate: newAnswers.eventDate,
          sportstoimprove: newAnswers.sportsToImprove,
          healthissues: newAnswers.healthIssues,
          targettime: newAnswers.targetTime,
          today: new Date().toISOString().split('T')[0],
          token
        })
          .then(() => toast.success('Your personalized training plan has been created!'))
          .catch((error) => console.error('Plan creation failed:', error))
          .finally(() => setPlanLoading(false)); // <-- hide loading overlay
        setCurrentStep(prev => prev + 1); // Continue as normal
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
        toast.success('Your answers have been saved successfully! Your training plan is being created...');
        setPlanLoading(true); // <-- show loading overlay
        // Start plan creation in the background (don't await)
        console.log('Token before generating plan:', token);
        console.log('New answers:', newAnswers);
        generateTrainingPlanWithAI({
          fitnessstatus: newAnswers.fitnessStatus,
          workoutfrequency: newAnswers.workoutFrequency,
          specialevent: newAnswers.specialEvent,
          eventdate: newAnswers.eventDate,
          sportstoimprove: newAnswers.sportsToImprove,
          healthissues: newAnswers.healthIssues,
          targettime: newAnswers.targetTime,
          today: new Date().toISOString().split('T')[0],
          token
        })
          .then(() => toast.success('Your personalized training plan has been created!'))
          .catch((error) => console.error('Plan creation failed:', error))
          .finally(() => setPlanLoading(false)); // <-- hide loading overlay
        setCurrentStep(prev => prev + 1); // Move to completion screen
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
          return <CompletionScreen onBack={handleBack} />;
        }
      case 8:
        return <CompletionScreen onBack={handleBack} />;
      default:
        return null;
    }
  };

  return (
    <>
      {/* Loading Popup Overlay for plan generation only */}
      {planLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center">
            <svg className="animate-spin h-8 w-8 text-purple-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
            <span className="text-lg font-semibold text-purple-700">Generating your training plan...</span>
          </div>
        </div>
      )}
      <MainLayout>
        <div className="py-12">
          {renderQuestion()}
        </div>
      </MainLayout>
    </>
  );
} 