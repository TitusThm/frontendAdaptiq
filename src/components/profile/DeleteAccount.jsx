import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export default function DeleteAccount({ onDeleteClick, userData }) {
  // Block deletion for active premium subscriptions (no end date = ongoing subscription)
  const hasActivePremiumSubscription = userData?.subscription?.type === 'PREMIUM' && !userData?.subscription?.endDate;

  return (
    <Card className="shadow-lg border-0 border-red-100">
      <CardContent className="p-6">
        <div className="text-center mb-4">
          <Trash2 className="w-8 h-8 text-red-500 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-800">Danger Zone</h3>
          <p className="text-sm text-gray-600">
            Permanently delete your account
          </p>
        </div>

        {/* Show warning for active premium users - they need to cancel subscription first */}
        {hasActivePremiumSubscription && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="text-sm text-amber-800 text-center">
              <p className="font-medium">Account deletion restricted</p>
              <p className="mt-1">
                You cannot delete your account while you have an active Premium subscription. 
                Please cancel your subscription first through the subscription management portal.
              </p>
            </div>
          </div>
        )}

        {/* Disable button for active premium users to prevent accidental deletion */}
        <Button
          variant="destructive"
          className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-300 disabled:hover:bg-gray-300 disabled:cursor-not-allowed"
          onClick={onDeleteClick}
          disabled={hasActivePremiumSubscription}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Account
        </Button>
      </CardContent>
    </Card>
  );
}
