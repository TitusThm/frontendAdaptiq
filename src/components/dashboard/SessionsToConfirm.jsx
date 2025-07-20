import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bike, Waves, Footprints, CheckCircle, Layers, Moon } from "lucide-react";
import { format } from "date-fns";
import { formatSessionType } from "@/utils/formatters";

// Dashboard component for confirming past uncompleted training sessions
export default function SessionsToConfirm({ trainingPlan, onCompleteSession, onNavigateToCalendar }) {
  // Only render if we have a training plan with sessions
  if (!trainingPlan || !trainingPlan.trainingSessions || trainingPlan.trainingSessions.length === 0) {
    return null;
  }

  // Get last 5 uncompleted sessions before today (excluding today's session)
  const today = new Date();
  const todayDateString = today.toDateString();
  const sessionsToConfirm = trainingPlan.trainingSessions
    .filter(s => {
      const sessionDate = new Date(s.scheduledDate);
      const sessionDateString = sessionDate.toDateString();
      // Exclude sessions that are completed, scheduled for today, or in the future
      return !s.completed && sessionDateString !== todayDateString && sessionDate < today;
    })
    .sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate))
    .slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sessions to Confirm</CardTitle>
        <CardDescription>Did you complete these recent sessions?</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sessionsToConfirm.length === 0 ? (
            <div className="text-center text-green-700 font-semibold py-4">
              All recent sessions are confirmed! Keep up the great work!
            </div>
          ) : (
            sessionsToConfirm.map(session => (
              <div key={session._id} className="flex items-center justify-between border-b pb-2 last:border-b-0 last:pb-0">
                <div className="flex items-center gap-2">
                  {/* Type icon */}
                  {(() => {
                    switch(session.type) {
                      case 'RUNNING':
                        return <Footprints className="w-5 h-5 text-green-800" />;
                      case 'CYCLING':
                        return <Bike className="w-5 h-5 text-blue-800" />;
                      case 'SWIMMING':
                        return <Waves className="w-5 h-5 text-purple-800" />;
                      case 'MULTI_SPORT':
                        return <Layers className="w-5 h-5 text-orange-800" />;
                      case 'REST':
                        return <Moon className="w-5 h-5 text-gray-800" />;
                      default:
                        return null;
                    }
                  })()}
                  <div>
                    <div className="font-semibold text-purple-700">{session.title || formatSessionType(session.type)}</div>
                    <div className="text-sm text-gray-500">{format(new Date(session.scheduledDate), "EEEE, dd MMM yyyy")}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex items-center gap-2"
                    onClick={() => onNavigateToCalendar(session._id)}
                  >
                    Open
                  </Button>
                  <Button
                    variant="outline"
                    className="flex items-center gap-2 border-green-600 text-green-700 hover:bg-green-600 hover:text-white"
                    onClick={() => onCompleteSession(session)}
                  >
                    <CheckCircle className="w-4 h-4" />
                    Done
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
} 