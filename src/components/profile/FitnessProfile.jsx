import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Edit, Loader2, Crown } from "lucide-react";

export default function FitnessProfile({
  personalQuestions,
  onUpdateAnswers,
  isCheckingPlans,
  isPremium,
  hasActiveTrainingPlan,
  planEndDate,
}) {
  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <User className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <CardTitle className="text-xl">Fitness Profile</CardTitle>
            <p className="text-gray-600 text-sm">
              Your personalized training preferences
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {personalQuestions.map((item, index) => {
            return (
              <div
                key={index}
                className="bg-gradient-to-br from-indigo-50 to-purple-100 border-indigo-200 border rounded-2xl p-6 hover:shadow-lg hover:scale-[1.02] transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-indigo-100 rounded-xl flex-shrink-0">
                    <div className="text-indigo-600">
                      <User className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-indigo-800 mb-3 text-sm leading-relaxed">
                      {item.question}
                    </h3>
                    <div className="bg-white/70 backdrop-blur-sm border-indigo-200 border rounded-xl px-4 py-3 shadow-sm">
                      <p className="text-indigo-800 font-semibold text-sm">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {personalQuestions.length === 0 && (
          <div className="text-center py-16">
            <div className="bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
              <User className="w-12 h-12 text-purple-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">
              Create Your Fitness Profile
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Complete our questionnaire to get personalized training
              recommendations tailored to your goals and fitness level.
            </p>
            <Button
              onClick={onUpdateAnswers}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-8 py-3 text-lg font-semibold"
            >
              <Edit className="w-5 h-5 mr-2" />
              Start Questionnaire
            </Button>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <div className="w-full relative group">
          <Button
            className="w-full"
            onClick={onUpdateAnswers}
            disabled={isCheckingPlans}
          >
            {isCheckingPlans ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Checking...
              </>
            ) : (
              <>
                <Edit className="w-5 h-5 mr-2" />
                Update Fitness Profile
              </>
            )}
          </Button>
          {!isPremium && hasActiveTrainingPlan && (
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-purple-600 text-white text-xs px-3 py-2 rounded-lg shadow-lg z-20 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-purple-600 rotate-45"></div>
              <Crown className="w-3 h-3 inline mr-1" />
              {planEndDate ? (
                <>
                  Premium feature - Available{" "}
                  {new Date(planEndDate).toLocaleDateString()}
                </>
              ) : (
                <>Premium feature - Click to upgrade!</>
              )}
            </div>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
