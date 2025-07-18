import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Crown } from "lucide-react";

export default function PremiumModal({
  isOpen,
  onClose,
  onUpgrade,
  trigger,
  planEndDate,
}) {
  const getModalContent = () => {
    const baseMessage = `You currently have an active training plan${
      planEndDate ? ` ending ${new Date(planEndDate).toLocaleDateString()}` : ""
    }.`;

    switch (trigger) {
      case "notifications":
        return {
          title: "Enable Notifications",
          message: `${baseMessage} Premium users can enable notifications anytime during their training plan, while free users need to wait until their current plan is completed.`,
        };
      default:
        return {
          title: "Update Questionnaire",
          message: `${baseMessage} Premium users can update their questionnaire answers anytime during their training plan, while free users need to wait until their current plan is completed.`,
        };
    }
  };

  const { title, message } = getModalContent();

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
            <DialogTitle className="text-2xl font-bold mb-4 text-gray-800 text-center">{title}</DialogTitle>
          </DialogHeader>
          <p className="text-gray-600 mb-6">{message}</p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={onClose} className="px-6">
              Cancel
            </Button>
            <Button
              onClick={onUpgrade}
              className="bg-purple-600 hover:bg-purple-700 px-6"
            >
              <Crown className="w-4 h-4 mr-2" />
              Upgrade for Flexibility
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
