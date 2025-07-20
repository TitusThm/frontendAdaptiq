import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Calendar, Flame } from "lucide-react";
import { format } from "date-fns";
import { formatGoalType } from "@/utils/formatters";

// Dashboard component for displaying the current goal and progress
export default function CurrentGoalCard({ goal, goalProgress, daysLeft, workoutStreak, streakMessage }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Current Goal</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-2">
          <span className="text-2xl font-bold text-purple-600">
            {goal ? (goal.description || formatGoalType(goal.type)) : '—'}
          </span>
          {goal && goal.endDate && (
            <span className="text-sm font-normal text-gray-500 text-right">{format(new Date(goal.endDate), "dd MMM yyyy")}</span>
          )}
        </div>
        {/* Timeline Progress Bar */}
        {goal && goal.startDate && goal.endDate ? (
          <div className="relative w-full h-6 mb-4 flex items-center">
            {/* Bar background with subtle shadow */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-2 bg-gray-200 rounded-full shadow-inner" />
            {/* Bar fill up to today */}
            {(() => {
              // Calculate timeline progress: start -> today -> end
              const start = new Date(goal.startDate);
              const end = new Date(goal.endDate);
              const today = new Date();
              const total = end - start;
              const elapsed = Math.min(today - start, total);
              const percent = total > 0 ? Math.max(0, Math.min(100, (elapsed / total) * 100)) : 0;
              return (
                <div
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-2 bg-gradient-to-r from-purple-600 to-purple-400 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.4)] transition-all duration-500"
                  style={{ width: `${percent}%`}}
                />
              );
            })()}
          </div>
        ) : (
          <Progress value={goalProgress} className="mb-4" />
        )}
        <div className="flex justify-between items-stretch gap-4">
          {/* Days left card with color coding: blue (30+ days) -> purple (< 30 days) */}
          <div className={`p-4 rounded-lg transition-all duration-300 flex-1 min-h-[120px] flex flex-col justify-center ${
            daysLeft === null 
              ? 'bg-gray-100 border-2 border-gray-200' 
              : daysLeft > 30 
                ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200' 
                : daysLeft > 14
                  ? 'bg-gradient-to-br from-blue-100 to-purple-100 border-2 border-blue-300'
                  : 'bg-gradient-to-br from-purple-100 to-purple-200 border-2 border-purple-300 shadow-lg'
          }`}>
            <div className="flex items-center gap-2 mb-1">
              <p className={`text-sm font-medium ${
                daysLeft === null 
                  ? 'text-gray-600' 
                  : daysLeft > 30 
                    ? 'text-blue-700'
                    : 'text-purple-700'
              }`}>
                Days Left
              </p>
              <Calendar className={`w-5 h-5 ${
                daysLeft === null 
                  ? 'text-gray-400' 
                  : daysLeft > 30 
                    ? 'text-blue-600'
                    : 'text-purple-600'
              }`} />
            </div>
            <p className={`text-2xl font-bold ${
              daysLeft === null 
                ? 'text-gray-600' 
                : daysLeft > 30 
                  ? 'text-blue-700' 
                  : daysLeft > 14
                    ? 'text-blue-800'
                    : 'text-purple-700'
            }`}>
              {daysLeft !== null ? `${daysLeft} days` : '—'}
            </p>
            {daysLeft !== null && (
              <p className={`text-xs mt-1 leading-tight ${
                daysLeft > 30 
                  ? 'text-blue-600' 
                  : 'text-purple-600'
              }`}>
                {daysLeft > 30 
                  ? 'Plenty of time to achieve your goal!' 
                  : daysLeft > 14 
                    ? 'Keep pushing, you\'re on track!' 
                    : 'Final stretch, give it your all!'}
              </p>
            )}
          </div>
          {/* Workout streak card with flame icons: 0 (gray) -> 1-4 (orange) -> 5-9 (double flame) -> 10+ (triple flame) */}
          <div className={`p-4 rounded-lg transition-all duration-300 flex-1 min-h-[120px] flex flex-col justify-center ${
            workoutStreak === 0 
              ? 'bg-gray-100 border-2 border-gray-200' 
              : workoutStreak < 5 
                ? 'bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-200' 
                : workoutStreak < 10 
                  ? 'bg-gradient-to-br from-orange-100 to-red-100 border-2 border-orange-300'
                  : 'bg-gradient-to-br from-orange-100 to-orange-200 border-2 border-orange-500 shadow-lg'
          }`}>
            <div className="flex items-center gap-2 mb-1">
              <p className={`text-sm font-medium ${
                workoutStreak === 0 ? 'text-gray-600' : 'text-orange-700'
              }`}>
                {workoutStreak >= 10 ? 'Fire Streak' : 'Streak'}
              </p>
              {workoutStreak === 0 ? (
                <Flame className="w-5 h-5 text-gray-400 stroke-2" style={{fill: 'none'}} />
              ) : workoutStreak < 5 ? (
                <Flame className="w-5 h-5 text-orange-500" />
              ) : workoutStreak < 10 ? (
                <div className="flex">
                  <Flame className="w-5 h-5 text-orange-600 -ml-0" />
                  <Flame className="w-5 h-5 text-orange-600 -ml-1" />
                </div>
              ) : (
                <div className="flex">
                  <Flame className="w-5 h-5 text-orange-700 -ml-0" />
                  <Flame className="w-5 h-5 text-orange-700 -ml-1" />
                  <Flame className="w-5 h-5 text-orange-700 -ml-1" />
                </div>
              )}
            </div>
            <p className={`text-2xl font-bold ${
              workoutStreak === 0 
                ? 'text-gray-600' 
                : workoutStreak < 5 
                  ? 'text-orange-600' 
                  : workoutStreak < 10 
                    ? 'text-red-600'
                    : 'text-orange-700'
            }`}>
              {workoutStreak} {workoutStreak === 1 ? 'workout' : 'workouts'}
            </p>
            {streakMessage && (
              <p className={`text-xs mt-1 leading-tight ${
                workoutStreak === 0 ? 'text-gray-500' : 'text-orange-600'
              }`}>
                {streakMessage}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 