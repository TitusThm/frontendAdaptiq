import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Info, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { isPremiumUser } from "@/utils/premiumHelper";

// AI Coach Update Component - Provides dynamic feedback based on training patterns
export default function AICoachUpdate({ trainingPlan, userData, setShowPremiumModal }) {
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
} 