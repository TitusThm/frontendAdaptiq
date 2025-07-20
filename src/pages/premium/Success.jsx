import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Crown, CheckCircle, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MainLayout from "@/components/layouts/MainLayout";

// Premium subscription success page after Stripe payment completion
export default function PremiumSuccess() {
  const navigate = useNavigate();

  return (
    <MainLayout>
      <div className="relative min-h-[calc(100vh-4rem)]">
        {/* animated gradient background */}
        <div className="fixed inset-0 -z-10 overflow-hidden">
          {/* Base gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-300 via-white to-purple-400 animate-gradient-1" />
          
          {/* Overlapping gradients */}
          <div className="absolute inset-0 bg-gradient-to-tl from-transparent via-white to-transparent animate-gradient-2 opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-purple-300 to-transparent animate-gradient-3 opacity-50" />
          
          {/* Radial pulse */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(147,51,234,0.3),transparent_70%)] animate-pulse" />
          </div>
        </div>

        <div className="relative z-10 container mx-auto px-4 py-8 max-w-4xl">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-8">
              <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-full p-8 shadow-xl shadow-purple-500/20">
                <Crown className="w-20 h-20 text-white drop-shadow-lg" strokeWidth={1.5} />
              </div>
            </div>
            <h1 className="text-5xl font-bold mb-4 text-purple-900">
              Welcome to ADAPTI<span className="text-purple-600">Q</span> Premium!
            </h1>
            <p className="text-2xl text-purple-800 mb-8">
              Your journey to advanced fitness training starts now.
            </p>
          </div>

          <Card className="bg-white/80 backdrop-blur-md border-2 border-purple-500/50 max-w-xl mx-auto">
            <CardHeader>
              <CardTitle className="text-2xl text-center text-purple-900">What's Next?</CardTitle>
              <CardDescription className="text-purple-700 text-center">
                Your premium features are now activated
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                {[
                  "Your plan adapts to your performance with AI support",
                  "Ask Q – your personal fitness & health chatbot",
                  "Track your progress with detailed insights",
                  "Export your training plan as an ICS calendar file",
                  "Email notifications to stay on top of your schedule",
                ].map((feature, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 text-purple-900"
                  >
                    <div className="bg-purple-500/20 rounded-full p-1">
                      <CheckCircle className="w-5 h-5 text-purple-600" />
                    </div>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <div className="pt-6">
                <Button
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white gap-2 py-6 text-lg"
                  onClick={() => navigate("/dashboard")}
                >
                  Go to Dashboard
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <style jsx>{`
          @keyframes gradient-1 {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }

          @keyframes gradient-2 {
            0% { background-position: 100% 0%; }
            50% { background-position: 0% 100%; }
            100% { background-position: 100% 0%; }
          }

          @keyframes gradient-3 {
            0% { background-position: 0% 100%; }
            50% { background-position: 100% 0%; }
            100% { background-position: 0% 100%; }
          }

          .animate-gradient-1 {
            background-size: 200% 200%;
            animation: gradient-1 8s ease infinite;
          }

          .animate-gradient-2 {
            background-size: 200% 200%;
            animation: gradient-2 12s ease infinite;
          }

          .animate-gradient-3 {
            background-size: 200% 200%;
            animation: gradient-3 10s ease infinite;
          }
        `}</style>
      </div>
    </MainLayout>
  );
} 