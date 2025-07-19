import { Button } from "../ui/button";
import { Dialog, DialogContent } from "../ui/dialog";
import { X, Trophy, Medal } from "lucide-react";
import { useNavigate } from "react-router-dom";

// Helper function to convert goal types to display names
const getGoalDisplayName = (goalType) => {
  const goalTypeMap = {
    'MARATHON': 'Marathon',
    'HALF_MARATHON': 'Half Marathon', 
    'TRIATHLON': 'Triathlon',
    'SWIMMING_EVENT': 'Swimming Event',
    'CYCLING_EVENT': 'Cycling Event',
    'GENERAL_FITNESS': 'Fitness Goal',
    'DURATION': 'Training Plan',
    'DISTANCE': 'Training Plan',
    'SESSION': 'Training Plan'
  };
  
  return goalTypeMap[goalType] || goalType || 'Training Plan';
};

export default function TrainingPlanCompletionModal({ 
  isOpen, 
  onClose,
  goalType = "Training Plan" 
}) {
  const navigate = useNavigate();
  const displayGoalType = getGoalDisplayName(goalType);

  const handleSetNewGoal = () => {
    // Clear any existing questionnaire answers to ensure fresh start
    sessionStorage.removeItem('questionnaireAnswers');
    
    // Close the modal first
    onClose();
    
    // Navigate to questionnaire
    navigate('/questionnaire');
  };

  const handleMaybeLater = () => {
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 bg-white rounded-3xl overflow-hidden border-0">
        
        {/* Trophy icon */}
        <div className="flex justify-center pt-8 pb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
            <Trophy className="w-8 h-8 text-white" />
          </div>
        </div>

        {/* Content */}
        <div className="px-8 pb-8 text-center">
          {/* Congratulations text */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-purple-600 mb-2 flex items-center justify-center gap-2">
              🎉 Congratulations! 🎉
            </h2>
            <p className="text-lg text-gray-800 mb-4">
              You've successfully completed your{" "}
              <span className="font-semibold text-purple-600">{displayGoalType}</span> training plan!
            </p>
          </div>

          {/* Achievement unlocked section */}
          <div className="bg-gradient-to-r from-purple-500 to-purple-700 rounded-2xl p-6 mb-6 text-white">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Medal className="w-6 h-6" />
              <span className="font-semibold">Achievement Unlocked</span>
            </div>
            <p className="text-sm">
              You've completed your {displayGoalType.toLowerCase()} training plan! Your dedication
              and consistency have paid off.
            </p>
          </div>

          {/* Action buttons - Using Shadcn Button component */}
          <div className="space-y-3">
            <Button
              onClick={handleSetNewGoal}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-medium"
            >
              Set New Goal
            </Button>
            
            <Button
              onClick={handleMaybeLater}
              variant="outline"
              className="w-full border-gray-300 text-gray-600 hover:bg-gray-50 py-3 rounded-xl font-medium"
            >
              Maybe Later
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 