import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, Badge, Zap } from "lucide-react";
import { createPortalSession } from "@/api/user/user";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

// Component to display and manage user subscription status
export default function SubscriptionPlan({ userData }) {
  const navigate = useNavigate();

  // Handle subscription actions - either open Stripe portal or navigate to upgrade
  const handleSubscriptionAction = async () => {
    if (userData?.subscription?.type === "PREMIUM") {
      // Premium users get access to Stripe customer portal
      try {
        const url = await createPortalSession();
        window.location.href = url;
      } catch (error) {
        console.error("Failed to open subscription management:", error);
        toast.error("Failed to open subscription management");
      }
    } else {
      // Free users navigate to premium upgrade page
      navigate("/premium");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Subscription Management</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Display subscription type with appropriate icon */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg font-medium">
            {userData?.subscription?.type === "PREMIUM" ? (
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-500" />
                <span>ADAPTIQ Premium</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Badge className="w-5 h-5 text-purple-600" />
                <span>ADAPTIQ Free</span>
              </div>
            )}
          </span>
          {/* Show subscription status badges for premium users */}
          {userData?.subscription?.type === "PREMIUM" &&
            (userData?.subscription?.endDate ? (
              <div className="flex items-center gap-2">
                <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 rounded-full whitespace-nowrap">
                  Ends{" "}
                  {new Date(userData.subscription.endDate).toLocaleDateString()}
                </span>
              </div>
            ) : (
              <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">
                Active
              </span>
            ))}
        </div>

        {/* Info message for users with cancelled premium subscription */}
        {userData?.subscription?.type === "PREMIUM" &&
          userData?.subscription?.endDate && (
            <p className="text-sm text-gray-500 mb-4">
              You'll retain Premium access until the end of your billing period.
            </p>
          )}

        {/* Action button - changes based on subscription status */}
        <Button
          variant={
            userData?.subscription?.type === "PREMIUM" ? "outline" : "default"
          }
          className="w-full"
          onClick={handleSubscriptionAction}
        >
          <Zap className="w-4 h-4 mr-2" />
          {userData?.subscription?.type === "PREMIUM"
            ? "Manage subscription"
            : "Upgrade to Premium"}
        </Button>
      </CardContent>
    </Card>
  );
}
