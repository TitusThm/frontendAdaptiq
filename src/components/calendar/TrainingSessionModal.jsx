import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTitle, DialogHeader } from "../ui/dialog";
import { Crown, CheckCircle, X, Footprints, Bike, Waves, Layers, Moon, Calendar as CalendarIcon } from "lucide-react";
import { formatSessionType, formatIntensity, formatDuration } from "../../utils/formatters";

/**
 * Training Session Modal Component
 *
 * Displays session details and provides action buttons for status management:
 * - FUTURE SESSIONS: Both buttons disabled (view-only)
 * - TODAY/PAST SESSIONS:
 *   • Planned status: Both buttons available
 *   • Completed status: "Done" button greyed out, "Skip" button available
 *   • Skipped status: "Skip" button greyed out, "Done" button available
 * - RACE DAYS: No action buttons (special events)
 *
 * Users can change status by clicking the opposite action button.
 */

export default function TrainingSessionModal({ 
  session, 
  open, 
  onClose, 
  onSkip, 
  onComplete, 
  isUpdatingSession,
  onViewActivity
}) {
  if (!session) return null;

  // Check if the session is in the future (after today)
  const sessionDate = new Date(session.scheduledDate);
  const today = new Date();
  // Set today to start of day for accurate comparison
  today.setHours(0, 0, 0, 0);
  sessionDate.setHours(0, 0, 0, 0);

  const isFutureSession = sessionDate > today;
  const isRaceDay = session.isRaceDay;

  // Get sport configuration for consistent styling
  const getSessionConfig = (type, isRaceDay) => {
    if (isRaceDay) {
      return {
        icon: Crown,
        gradient: "from-yellow-400 to-yellow-600",
        textColor: "text-yellow-700",
        borderColor: "border-yellow-200",
      };
    }
    
    switch (type) {
      case "RUNNING":
        return {
          icon: Footprints,
          gradient: "from-green-400 to-emerald-600",
          textColor: "text-green-700",
          borderColor: "border-green-200",
        };
      case "CYCLING":
        return {
          icon: Bike,
          gradient: "from-blue-400 to-cyan-600",
          textColor: "text-blue-700",
          borderColor: "border-blue-200",
        };
      case "SWIMMING":
        return {
          icon: Waves,
          gradient: "from-purple-400 to-violet-600",
          textColor: "text-purple-700",
          borderColor: "border-purple-200",
        };
      case "MULTI_SPORT":
        return {
          icon: Layers,
          gradient: "from-orange-400 to-amber-600",
          textColor: "text-orange-700",
          borderColor: "border-orange-200",
        };
      case "REST":
        return {
          icon: Moon,
          gradient: "from-gray-400 to-slate-600",
          textColor: "text-gray-700",
          borderColor: "border-gray-200",
        };
      default:
        return {
          icon: CalendarIcon,
          gradient: "from-purple-400 to-purple-600",
          textColor: "text-purple-700",
          borderColor: "border-purple-200",
        };
    }
  };

  const sessionConfig = getSessionConfig(session.type, isRaceDay);
  const SessionIcon = sessionConfig.icon;

  // Helper to format pace based on session type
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

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-3 pb-6">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-full bg-gradient-to-br ${sessionConfig.gradient} shadow-lg`}
            >
              <SessionIcon className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                {isRaceDay ? "🏆 Race Day Event" : (session.title || formatSessionType(session.type))}
              </DialogTitle>
              <p className="text-sm text-gray-600 mt-1">
                {(() => {
                  const date = new Date(session.scheduledDate);
                  const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
                  const dayMonthYear = date.toLocaleDateString("en-GB", { 
                    day: "numeric", 
                    month: "short", 
                    year: "numeric" 
                  });
                  return `${weekday}, ${dayMonthYear}`;
                })()}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Main Details Grid */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Distance</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">
                {session.distance ? `${session.distance} km` : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Duration</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">
                {session.duration ? formatDuration(session.duration * 60) : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Pace</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">
                {formatPlannedPace(session.type, session.duration, session.distance)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Intensity</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">
                {session.intensity ? formatIntensity(session.intensity) : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Status</p>
              <p className="text-sm font-semibold mt-1">
                {session.skipped ? (
                  <span className="text-red-600">Skipped</span>
                ) : session.completed ? (
                  <span className="text-green-600">Completed</span>
                ) : (
                  <span className="text-yellow-600">Planned</span>
                )}
              </p>
            </div>
            <div></div>
          </div>

          {/* Description */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Description</p>
            <p className="text-sm text-gray-700 mt-1 leading-relaxed">
              {session.description || "No description provided."}
            </p>
          </div>

          {/* Linked Activity */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Linked Activity</p>
            <div className="text-sm text-gray-700 mt-1">
              {session.activity ? (
                <button 
                  onClick={() => onViewActivity(session.activity)}
                  className="text-purple-600 font-medium hover:text-purple-800 hover:underline cursor-pointer"
                >
                  View linked activity →
                </button>
              ) : (
                <span className="text-gray-500">No activity linked</span>
              )}
            </div>
          </div>

          {/* Show message for race day events */}
          {isRaceDay && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Crown className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-yellow-800 text-sm font-medium leading-relaxed">
                    This is your race day! This special event cannot be marked as
                    completed or skipped through the calendar. Good luck with your{" "}
                    {session.title?.toLowerCase().replace("race day - ", "") ||
                      "event"}
                    !
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Show message for future sessions */}
          {isFutureSession && !isRaceDay && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <svg
                  className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <p className="text-blue-800 text-sm font-medium leading-relaxed">
                    This is a future training session. You can only mark sessions
                    as completed or skipped on or after their scheduled date.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Only show action buttons for non-race day events */}
          {!isRaceDay && (
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => onSkip(session)}
                disabled={isFutureSession || session.skipped || isUpdatingSession}
                className={`flex-1 flex items-center justify-center gap-2 font-semibold transition-all duration-150 ${
                  isFutureSession || session.skipped || isUpdatingSession
                    ? "bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed opacity-70 hover:bg-gray-200"
                    : "border-red-600 text-red-700 hover:bg-red-600 hover:text-white hover:shadow-lg"
                }`}
                title={
                  isFutureSession
                    ? "You can only mark this session as skipped on or after the scheduled date."
                    : session.skipped
                    ? 'Session already skipped. Use "Done" to change status.'
                    : isUpdatingSession
                    ? "Updating session..."
                    : "Mark as skipped"
                }
              >
                {isUpdatingSession ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Updating...
                  </>
                ) : (
                  <>
                    <X className="w-4 h-4" />
                    Skip
                  </>
                )}
              </Button>
              
              <Button
                variant="outline"
                onClick={() => onComplete(session)}
                disabled={isFutureSession || session.completed || isUpdatingSession}
                className={`flex-1 flex items-center justify-center gap-2 font-semibold transition-all duration-150 ${
                  isFutureSession || session.completed || isUpdatingSession
                    ? "bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed opacity-70 hover:bg-gray-200"
                    : "border-green-600 text-green-700 hover:bg-green-600 hover:text-white hover:shadow-lg"
                }`}
                title={
                  isFutureSession
                    ? "You can only mark this session as done on or after the scheduled date."
                    : session.completed
                    ? 'Session already completed. Use "Skip" to change status.'
                    : isUpdatingSession
                    ? "Updating session..."
                    : "Mark as done"
                }
              >
                {isUpdatingSession ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Updating...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Done
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
} 