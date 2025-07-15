import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings, Crown } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function ProfileSettings({
  userData,
  isUpdatingPrivacy,
  handlePrivacyChange,
  notificationEnabled,
  isUpdatingNotification,
  handleNotificationChange,
  isPremium,
  hasActiveTrainingPlan,
}) {
  const handlePrivacyToggle = (checked) => {
    handlePrivacyChange(checked);
  };

  return (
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
        <div className="flex items-start space-x-4 p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
          <Checkbox
            id="privacy"
            checked={userData?.privacy || false}
            onCheckedChange={handlePrivacyToggle}
            disabled={isUpdatingPrivacy}
            className="mt-1"
          />
          <div className="space-y-1">
            <Label
              htmlFor="privacy"
              className="font-medium text-gray-800 text-sm cursor-pointer"
            >
              Research Data
            </Label>
            <p className="text-xs text-gray-500">
              Allow anonymous data for research
            </p>
          </div>
        </div>

        {/* Notification Toggle */}
        <div className="flex items-start space-x-4 p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-start space-x-4">
                  <Checkbox
                    id="notifications"
                    checked={notificationEnabled}
                    onCheckedChange={handleNotificationChange}
                    disabled={
                      isUpdatingNotification ||
                      (!isPremium && hasActiveTrainingPlan)
                    }
                    className="mt-1"
                  />
                  <div className="space-y-1">
                    <Label
                      htmlFor="notifications"
                      className="font-medium text-gray-800 text-sm cursor-pointer"
                    >
                      Email Notifications
                    </Label>
                    <p className="text-xs text-gray-500">
                      Receive updates about your training and achievements
                    </p>
                  </div>
                </div>
              </TooltipTrigger>
              {!isPremium && hasActiveTrainingPlan && (
                <TooltipContent side="bottom" align="center">
                  <div className="flex items-center">
                    <Crown className="w-3 h-3 inline mr-1" />
                    Premium required to enable notifications during an active
                    plan
                  </div>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </div>
      </CardContent>
    </Card>
  );
}
