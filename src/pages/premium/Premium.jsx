import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Check, Crown, Zap, BarChart3, Calendar } from "lucide-react";
import { toast } from "sonner";

// Premium subscription page with Stripe checkout integration
export default function Premium() {
  const benefits = [
    "Detailed analytics to track your progress and trends",
    "Start a new training plan anytime – no need to wait",
    "Adaptive plans that respond to your real progress",
    "Ask Q – your personal fitness & health chatbot",
    "Export your training plan as an ICS calendar file",
    "Email notifications to stay on top of your schedule",
  ];

  // Handle Stripe checkout session creation and redirect
  const handleStripeCheckout = async () => {
    try {
      const token = localStorage.getItem("authToken");

      if (!token || token === "undefined") {
        toast.error("Please log in to upgrade to Premium.");
        return;
      }

      const response = await fetch(
        `${
          import.meta.env.VITE_BACKEND_BASE_URL
        }/api/payment/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create checkout session");
      }

      // Redirect to Stripe Checkout
      window.location.href = data.url;
    } catch (error) {
      console.error("Error initiating checkout:", error);
      toast.error(
        "Failed to initiate checkout. Please try again or contact support."
      );
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* Animated Gradient Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-800 via-black to-blue-800 animate-gradient" />
        <div className="absolute inset-0 opacity-40">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.2),transparent_50%)] animate-pulse" />
        </div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-16 max-w-6xl">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="animate-fade-in-up">
            <h1 className="text-5xl font-bold mb-4 text-white">
              Upgrade to ADAPTI<span className="text-purple-400">Q</span>{" "}
              Premium
            </h1>
            <p className="text-2xl text-gray-200 max-w-2xl mx-auto">
              Transform your training journey with cutting-edge AI technology
            </p>
          </div>
        </div>

        {/* Premium Card */}
        <Card className="w-full max-w-lg mx-auto border-2 border-purple-600 bg-black/40 backdrop-blur-md text-white">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-white">
              Premium Plan
            </CardTitle>
            <CardDescription className="text-lg text-gray-300">
              All features to maximize your training potential
            </CardDescription>
            <div className="mt-4">
              <span className="text-4xl font-bold text-white">€9,99</span>
              <span className="text-gray-300">/month</span>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {benefits.map((benefit, index) => (
                <li
                  key={index}
                  className="flex items-center gap-3 animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="bg-purple-400/20 rounded-full p-1">
                    <Check className="w-4 h-4 text-purple-400" />
                  </div>
                  <span className="text-gray-200">{benefit}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button
              size="lg"
              className="w-full text-lg gap-2 bg-purple-600 hover:bg-purple-700 transition-colors"
              onClick={handleStripeCheckout}
            >
              <Crown className="w-5 h-5" />
              Upgrade Now
            </Button>
            <p className="text-sm text-gray-300 text-center">Cancel anytime.</p>
          </CardFooter>
        </Card>

        {/* Features Grid */}
        <div className="mt-24">
          <h2 className="text-3xl font-bold text-center mb-12 text-white">
            Why Choose Premium?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* AI Training Feature */}
            <Card className="bg-black/40 backdrop-blur-md text-white border-purple-600/40">
              <CardHeader>
                <div className="bg-gradient-to-r from-purple-400/20 to-purple-600/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-purple-400" />
                </div>
                <CardTitle className="text-white">
                  AI-Powered Training
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Get personalized workout plans that adapt to your progress and
                  goals – with support from Ask Q, your fitness and health
                  chatbot.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Analytics Feature */}
            <Card className="bg-black/40 backdrop-blur-md text-white border-purple-600/40">
              <CardHeader>
                <div className="bg-gradient-to-r from-blue-400/20 to-blue-600/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-blue-400" />
                </div>
                <CardTitle className="text-white">Advanced Analytics</CardTitle>
                <CardDescription className="text-gray-300">
                  Track your progress with detailed insights, performance
                  metrics, and trends to better understand your improvements
                  over time.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Calendar Feature */}
            <Card className="bg-black/40 backdrop-blur-md text-white border-purple-600/40">
              <CardHeader>
                <div className="bg-gradient-to-r from-green-400/20 to-green-600/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Calendar className="w-6 h-6 text-green-400" />
                </div>
                <CardTitle className="text-white">
                  Calendar Integration
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Seamlessly export your workouts to your personal calendar and
                  receive email notifications
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </div>

      {/* custom styles for animations */}
      <style jsx>{`
        @keyframes gradient {
          0% {
            background-position: 0% 0%;
          }
          25% {
            background-position: 100% 0%;
          }
          50% {
            background-position: 100% 100%;
          }
          75% {
            background-position: 0% 100%;
          }
          100% {
            background-position: 0% 0%;
          }
        }

        .animate-gradient {
          background-size: 300% 300%;
          animation: gradient 15s ease infinite;
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 1s ease-out;
        }

        .animate-fade-in {
          opacity: 0;
          animation: fade-in 0.5s ease-out forwards;
        }

        @keyframes fade-in {
          to {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
