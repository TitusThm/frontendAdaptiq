import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";

// Unified premium modal for all premium features across the app
export default function PremiumModal({ 
  isOpen, 
  onClose, 
  trigger, 
  input = "",
  planEndDate 
}) {
  const navigate = useNavigate();

  // Close modal and navigate to premium page
  const handleUpgrade = () => {
    onClose();
    navigate("/premium");
  };

  // Get modal title based on feature trigger
  const getTitleForTrigger = () => {
    switch (trigger) {
      case "chat":
        return "ASK Q";
      case "export":
        return "Calendar Export";
      case "notifications":
        return "Email Notifications";
      case "analytics":
        return "Training Analytics";
      case "questionnaire":
        return "Update Questionnaire";
      case "training-plan":
        return "Create New Training Plan";
      default:
        return "Premium Feature";
    }
  };

  // Get modal message based on feature trigger  
  const getMessageForTrigger = () => {
    // Special handling for questionnaire - includes plan end date
    if (trigger === "questionnaire") {
      const baseMessage = `You currently have an active training plan${
        planEndDate ? ` ending ${new Date(planEndDate).toLocaleDateString()}` : ""
      }.`;
      return (
        <>
          {baseMessage} Premium users can update their questionnaire answers anytime during their training plan, while free users need to wait until their current plan is completed.
        </>
      );
    }

    // Special handling for notifications when from profile page
    if (trigger === "notifications" && planEndDate) {
      const baseMessage = `You currently have an active training plan${
        planEndDate ? ` ending ${new Date(planEndDate).toLocaleDateString()}` : ""
      }.`;
      return (
        <>
          {baseMessage} Premium users can enable notifications anytime during their training plan, while free users need to wait until their current plan is completed.
        </>
      );
    }

    switch (trigger) {
      case "chat":
        return input.trim() ? (
          <>
            Great question! The AI Sports Assistant Q is available for
            Premium users only. Upgrade now to get personalized answers
            to "
            <em>
              {input.length > 50
                ? input.substring(0, 50) + "..."
                : input}
            </em>
            " and all your other fitness questions!
          </>
        ) : (
          <>
            The AI Sports Assistant Q is available for Premium users
            only. Upgrade now to get personalized training advice and
            answers to all your fitness questions!
          </>
        );
      case "export":
        return (
          <>
            Export your training plan as an ICS file to add it to your
            personal calendar. This premium feature lets you keep all your
            training sessions organized across all your devices!
          </>
        );
      case "notifications":
        return (
          <>
            Enable email notifications to receive updates about your
            training and achievements.
          </>
        );
      case "analytics":
        return (
          <>
            Access detailed analytics to track your progress, view trends, 
            and get insights into your training performance. See how you're 
            progressing towards your goals with comprehensive data visualization.
          </>
        );
      case "training-plan":
        return (
          <>
            You currently have an active training plan. Premium users can create new training plans anytime during their active plan, while free users need to wait until their current plan is completed.
          </>
        );
      default:
        return "This feature is available for Premium users only.";
    }
  };

  // Get upgrade button text based on feature trigger
  const getButtonTextForTrigger = () => {
    switch (trigger) {
      case "chat":
        return "Unlock AI Assistant";
      case "export":
        return "Enable Calendar Export";
      case "notifications":
        return "Enable Email Notifications";
      case "analytics":
        return "Unlock Analytics";
      case "questionnaire":
        return "Upgrade for Flexibility";
      case "training-plan":
        return "Upgrade for Flexibility";
      default:
        return "Upgrade";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-full p-4">
              <Crown className="w-8 h-8 text-white" />
            </div>
          </div>
          
          <DialogHeader className="text-center">
            <DialogTitle className="text-2xl font-bold mb-4 text-gray-800 text-center">
              {getTitleForTrigger()}
            </DialogTitle>
          </DialogHeader>
          
          <p className="text-gray-600 mb-6">
            {getMessageForTrigger()}
          </p>
          
          <div className="flex gap-3 justify-center">
            <Button
              variant="outline"
              onClick={onClose}
              className="px-6"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpgrade}
              className="bg-purple-600 hover:bg-purple-700 px-6"
            >
              {(trigger === "analytics" || trigger === "chat" || trigger === "export" || trigger === "notifications" || trigger === "questionnaire" || trigger === "training-plan") && <Crown className="w-4 h-4 mr-2" />}
              {getButtonTextForTrigger()}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 