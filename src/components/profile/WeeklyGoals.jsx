import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Trophy, Waves, Bike, User } from "lucide-react";
import CircleProgress from "./CircleProgress";

export default function WeeklyGoals({ weeklyGoalsData }) {
  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Activity className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <CardTitle className="text-xl">Weekly Goals</CardTitle>
              <p className="text-gray-600 text-sm">
                Track your progress across different sports
              </p>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <CircleProgress
            sport="Running"
            actual={weeklyGoalsData.completed.RUNNING}
            goal={weeklyGoalsData.goals.RUNNING}
            color="text-green-500"
            icon={User}
          />
          <CircleProgress
            sport="Cycling"
            actual={weeklyGoalsData.completed.CYCLING}
            goal={weeklyGoalsData.goals.CYCLING}
            color="text-yellow-500"
            icon={Bike}
          />
          <CircleProgress
            sport="Swimming"
            actual={weeklyGoalsData.completed.SWIMMING}
            goal={weeklyGoalsData.goals.SWIMMING}
            color="text-blue-500"
            icon={Waves}
          />
          <CircleProgress
            sport="Multi-Sport"
            actual={weeklyGoalsData.completed.MULTI_SPORT}
            goal={weeklyGoalsData.goals.MULTI_SPORT}
            color="text-purple-500"
            icon={Trophy}
          />
        </div>

        {/* Summary stats */}
        <div className="mt-8 pt-6 border-t border-gray-100">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-purple-600">
                {(
                  weeklyGoalsData.completed.RUNNING +
                  weeklyGoalsData.completed.CYCLING +
                  weeklyGoalsData.completed.SWIMMING +
                  weeklyGoalsData.completed.MULTI_SPORT
                ).toFixed(1)}
              </p>
              <p className="text-sm text-gray-600">Completed km this week</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">
                {weeklyGoalsData.completedSessions}
              </p>
              <p className="text-sm text-gray-600">
                Sessions completed this week
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">
                {weeklyGoalsData.totalSessions > 0
                  ? Math.round(
                      (weeklyGoalsData.completedSessions /
                        weeklyGoalsData.totalSessions) *
                        100
                    )
                  : 0}
                %
              </p>
              <p className="text-sm text-gray-600">
                Training plan progress this week
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
