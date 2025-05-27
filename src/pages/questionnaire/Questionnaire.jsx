import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FitnessQuestion from '../../components/questionnaire/FitnessQuestion';
import WorkoutFrequencyQuestion from '../../components/questionnaire/WorkoutFrequencyQuestion';
import SpecialEventQuestion from '../../components/questionnaire/SpecialEventQuestion';
import EventDateQuestion from '../../components/questionnaire/EventDateQuestion';
import SportSelectionQuestion from '../../components/questionnaire/SportSelectionQuestion';
import HealthIssuesQuestion from '../../components/questionnaire/HealthIssuesQuestion';
import StravaConnection from '../../components/questionnaire/StravaConnection';
import CompletionScreen from '../../components/questionnaire/CompletionScreen';
import MainLayout from '../../components/layouts/MainLayout';

/**
 * Questionnaire Component
 * 
 * Manages the flow of the fitness questionnaire with the following steps:
 * 1. Fitness Status (beginner/intermediate/professional)
 * 2. Workout Frequency (1-2/3-4/5+ workouts)
 * 3. Special Event Selection (marathon/triathlon/etc.)
 * 4a. Event Date Selection (if special event selected)
 * 4b. Sport Selection (if no special event)
 * 5. Health Issues
 * 6. Strava Connection
 * 7. Completion Screen
 */
export default function Questionnaire() {
  const navigate = useNavigate();
  
  // Track current question number
  const [currentStep, setCurrentStep] = useState(1);
  
  // Store all questionnaire answers
  const [answers, setAnswers] = useState({});

  /**
   * Handles progression to next question and stores answers
   * @param {any} answer - The user's answer to the current question
   */
  const handleNext = (answer) => {
    setAnswers(prev => {
      const newAnswers = { ...prev };
      // Store answer based on current step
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
          // Conditional storage based on special event selection
          if (answers.specialEvent !== 'none') {
            newAnswers.eventDate = answer;
          } else {
            newAnswers.sportsToImprove = answer;
          }
          break;
        case 5:
          newAnswers.healthIssues = answer;
          break;
        case 6:
          newAnswers.stravaConnection = answer;
          break;
      }
      return newAnswers;
    });
    
    // Progress to next question if not at the end
    if (currentStep < 7) {
      setCurrentStep(prev => prev + 1);
    }
  };

  /**
   * Handles navigation to previous question
   */
  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  return (
    <MainLayout>
      <div className="py-12">
        {/* Render appropriate question component based on current step */}
        {currentStep === 1 && <FitnessQuestion onNext={handleNext} />}
        {currentStep === 2 && (
          <WorkoutFrequencyQuestion 
            onNext={handleNext}
            onBack={handleBack}
          />
        )}
        {currentStep === 3 && (
          <SpecialEventQuestion 
            onNext={handleNext}
            onBack={handleBack}
          />
        )}
        {/* Conditional rendering for step 4 based on special event answer */}
        {currentStep === 4 && answers.specialEvent !== 'none' && (
          <EventDateQuestion 
            onNext={handleNext}
            onBack={handleBack}
          />
        )}
        {currentStep === 4 && answers.specialEvent === 'none' && (
          <SportSelectionQuestion 
            onNext={handleNext}
            onBack={handleBack}
          />
        )}
        {currentStep === 5 && (
          <HealthIssuesQuestion 
            onNext={handleNext}
            onBack={handleBack}
          />
        )}
        {currentStep === 6 && (
          <StravaConnection 
            onNext={handleNext}
            onBack={handleBack}
          />
        )}
        {currentStep === 7 && (
          <CompletionScreen 
            onBack={handleBack}
          />
        )}
      </div>
    </MainLayout>
  );
} 