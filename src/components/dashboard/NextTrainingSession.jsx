import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bike, Waves, Footprints, CheckCircle, Layers, Moon, Plus } from "lucide-react";
import { format } from "date-fns";
import { formatSessionType, formatIntensity, formatDuration } from "@/utils/formatters";
import { useNavigate } from "react-router-dom";

// Calculate pace based on activity type and session data
const formatPlannedPace = (type, duration, distance) => {
  if (!duration || !distance) return '—';
  if (type === 'RUNNING') {
    // min/km as M:SS
    const total = duration / distance;
    const min = Math.floor(total);
    const sec = Math.round((total - min) * 60);
    return `${min}:${sec.toString().padStart(2, '0')} min/km`;
  } else if (type === 'CYCLING') {
    // km/h
    return `${((distance / duration) * 60).toFixed(2)} km/h`;
  } else if (type === 'SWIMMING') {
    // min/100m as M:SS
    const total = duration / (distance * 10);
    const min = Math.floor(total);
    const sec = Math.round((total - min) * 60);
    return `${min}:${sec.toString().padStart(2, '0')} min/100m`;
  } else {
    return '—';
  }
};

// Dashboard component for displaying the next training session
export default function NextTrainingSession({ 
  nextSession, 
  isNextSessionLoading, 
  nextSessionError, 
  onCompleteSession, 
  onNavigateToCalendar 
}) {
  const navigate = useNavigate();

  const handleCreateNewPlan = () => {
    // Clear any existing questionnaire answers to ensure fresh start
    sessionStorage.removeItem('questionnaireAnswers');
    navigate('/questionnaire');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Next Training Session</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {isNextSessionLoading ? (
            <p>Loading next session...</p>
          ) : nextSessionError ? (
            <div className="text-center space-y-4">
              <p className="text-gray-600">No training plan found</p>
              <Button 
                onClick={handleCreateNewPlan}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Training Plan
              </Button>
            </div>
          ) : nextSession ? (
            <>
              <div>
                {/* Activity type badge with icon and color coding */}
                {nextSession.type && (
                  <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold uppercase mb-1 ${
                    nextSession.type === 'RUNNING' ? 'bg-green-100 text-green-800' :
                    nextSession.type === 'CYCLING' ? 'bg-blue-100 text-blue-800' :
                    nextSession.type === 'SWIMMING' ? 'bg-purple-100 text-purple-800' :
                    nextSession.type === 'MULTI_SPORT' ? 'bg-orange-100 text-orange-800' :
                    nextSession.type === 'REST' ? 'bg-gray-100 text-gray-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {(() => {
                      switch(nextSession.type) {
                        case 'RUNNING':
                          return <Footprints className="w-3 h-3" />;
                        case 'CYCLING':
                          return <Bike className="w-3 h-3" />;
                        case 'SWIMMING':
                          return <Waves className="w-3 h-3" />;
                        case 'MULTI_SPORT':
                          return <Layers className="w-3 h-3" />;
                        case 'REST':
                          return <Moon className="w-3 h-3" />;
                        default:
                          return null;
                      }
                    })()}
                    {formatSessionType(nextSession.type)}
                  </span>
                )}
                <h3 className="text-xl font-semibold text-purple-600">
                  {nextSession.title || '—'}
                </h3>
                <p className="text-sm text-muted-foreground">{nextSession.scheduledDate ? format(new Date(nextSession.scheduledDate), "EEEE, dd MMM yyyy") : '—'}</p>
              </div>
              
              {/* Session metrics grid */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground uppercase">DISTANCE</p>
                  <p className="text-sm font-semibold">{nextSession.distance ? `${nextSession.distance} km` : '—'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground uppercase">DURATION</p>
                  <p className="text-sm font-semibold">{nextSession.duration ? formatDuration(nextSession.duration * 60) : '—'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground uppercase">PACE</p>
                  <p className="text-sm font-semibold">{formatPlannedPace(nextSession.type, nextSession.duration, nextSession.distance)}</p>
                </div>
              </div>
              
              {/* Intensity level */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground uppercase">INTENSITY</p>
                  <p className="text-sm font-semibold">{nextSession.intensity ? formatIntensity(nextSession.intensity) : '—'}</p>
                </div>
              </div>
              
              {/* Session description */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground uppercase">DESCRIPTION</p>
                  <p className="text-sm">
                    {nextSession.description || 'No description provided.'}
                  </p>
                </div>
              </div>
              
              {/* Action buttons */}
              <div className="flex gap-4 mt-4">
                {/* Primary action - view session details */}
                <Button
                  className="flex-1 flex items-center justify-center gap-2 text-lg font-semibold"
                  onClick={() => onNavigateToCalendar(nextSession._id)}
                >
                  Open
                </Button>
                {/* Secondary action - mark as completed (only enabled on scheduled day) */}
                <Button
                  variant="outline"
                  className={`flex-1 flex items-center justify-center gap-2 text-lg font-semibold transition-all duration-150
                    ${
                      !nextSession.scheduledDate ||
                      new Date(nextSession.scheduledDate).toDateString() !== new Date().toDateString() ||
                      nextSession.completed
                        ? 'bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed opacity-70 hover:bg-gray-200'
                        : 'border-green-600 text-green-700 hover:bg-green-600 hover:text-white hover:shadow-lg'
                    }
                  `}
                  onClick={() => onCompleteSession(nextSession)}
                  disabled={
                    !nextSession.scheduledDate ||
                    new Date(nextSession.scheduledDate).toDateString() !== new Date().toDateString() ||
                    nextSession.completed
                  }
                  title={
                    !nextSession.scheduledDate ||
                    new Date(nextSession.scheduledDate).toDateString() !== new Date().toDateString()
                      ? 'You can only mark this session as done on the scheduled day.'
                      : nextSession.completed
                        ? 'Session already completed.'
                        : 'Mark as done'
                  }
                >
                  <CheckCircle className="w-5 h-5" />
                  Done
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center space-y-4">
              <p className="text-gray-600">No upcoming training session found</p>
              <Button 
                onClick={handleCreateNewPlan}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Training Plan
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
} 