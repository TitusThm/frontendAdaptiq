import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { XCircle, Home, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MainLayout from "@/components/layouts/MainLayout";

// Premium subscription cancellation page after Stripe checkout cancelled
export default function PremiumCancel() {
  const navigate = useNavigate();

  return (
    <MainLayout>
      <div className="relative min-h-[calc(100vh-4rem)]">
        {/* animated gradient background */}
        <div className="fixed inset-0 -z-10 overflow-hidden">
          {/* Base gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-red-300 via-white to-red-400 animate-gradient-1" />
          
          {/* Overlapping gradients */}
          <div className="absolute inset-0 bg-gradient-to-tl from-transparent via-white to-transparent animate-gradient-2 opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-red-300 to-transparent animate-gradient-3 opacity-50" />
          
          {/* Radial pulse */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(239,68,68,0.3),transparent_70%)] animate-pulse" />
          </div>
        </div>

        <div className="relative z-10 container mx-auto px-4 py-8 max-w-4xl">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-8">
              <div className="bg-gradient-to-br from-red-500 to-red-700 rounded-full p-8 shadow-xl shadow-red-500/20">
                <XCircle className="w-20 h-20 text-white drop-shadow-lg" strokeWidth={1.5} />
              </div>
            </div>
            <h1 className="text-5xl font-bold mb-4 text-red-900">
              Payment Cancelled
            </h1>
            <p className="text-2xl text-red-800 mb-8">
              No worries! Your upgrade to ADAPTIQ Premium was cancelled.
            </p>
          </div>

          <Card className="bg-white/80 backdrop-blur-md border-2 border-red-500/50">
            <CardHeader>
              <CardTitle className="text-2xl text-center text-red-900">What would you like to do next?</CardTitle>
              <CardDescription className="text-red-700 text-center">
                You can continue using ADAPTIQ with the free features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">

              <div className="pt-6 space-y-3">
                <Button
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white gap-2 py-6 text-lg"
                  onClick={() => navigate("/dashboard")}
                >
                  <Home className="w-5 h-5" />
                  Continue to Dashboard
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full border-red-300 text-red-700 hover:bg-red-50 gap-2 py-6 text-lg"
                  onClick={() => navigate("/premium")}
                >
                  <ArrowLeft className="w-5 h-5" />
                  View Premium Features Again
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