import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { Crown, CheckCircle, X } from "lucide-react";
import { formatSessionType, formatIntensity } from "../../utils/formatters";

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
  isUpdatingSession 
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

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className={isRaceDay ? "border-purple-400 border-2" : ""}>
        <DialogTitle className={isRaceDay ? "text-purple-800" : ""}>
          {isRaceDay ? "🏆 Race Day Event Details" : "Training Session Details"}
        </DialogTitle>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-4xl"
        ></button>
        
        <div className="mt-4 space-y-4">
          <div>
            <span
              className={`block text-lg font-bold mb-2 ${
                isRaceDay ? "text-purple-700" : "text-purple-700"
              }`}
            >
              {session.title || formatSessionType(session.type)}
            </span>
            <span className="block text-gray-500">
              {new Date(session.scheduledDate).toLocaleDateString()}
            </span>
          </div>
          
          <div>
            <b>Description:</b>
            <div className="mt-1">
              {session.description || "No description provided."}
            </div>
          </div>
          
          <div>
            <b>Distance:</b> {session.distance ? `${session.distance} km` : "—"}
          </div>
          
          <div>
            <b>Time:</b> {session.duration ? `${session.duration} min` : "—"}
          </div>
          
          <div>
            <b>Intensity:</b>{" "}
            {session.intensity ? formatIntensity(session.intensity) : "—"}
          </div>
          
          <div>
            <b>Status:</b>{" "}
            {session.skipped ? (
              <span className="text-red-600 font-semibold">Skipped</span>
            ) : session.completed ? (
              <span className="text-green-600 font-semibold">Completed</span>
            ) : (
              <span className="text-yellow-600 font-semibold">Planned</span>
            )}
          </div>

          {/* Show message for race day events */}
          {isRaceDay && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mt-4">
              <div className="flex items-center space-x-2">
                <Crown className="w-5 h-5 text-purple-600" />
                <p className="text-purple-800 text-sm font-medium">
                  This is your race day! This special event cannot be marked as
                  completed or skipped through the calendar. Good luck with your{" "}
                  {session.title?.toLowerCase().replace("race day - ", "") ||
                    "event"}
                  !
                </p>
              </div>
            </div>
          )}

          {/* Show message for future sessions */}
          {isFutureSession && !isRaceDay && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
              <div className="flex items-center space-x-2">
                <svg
                  className="w-5 h-5 text-blue-600"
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
                <p className="text-blue-800 text-sm font-medium">
                  This is a future training session. You can only mark sessions
                  as completed or skipped on or after their scheduled date.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Only show action buttons for non-race day events */}
        {!isRaceDay && (
          <div className="flex gap-4 mt-6">
            <Button
              variant="outline"
              onClick={() => onSkip(session)}
              disabled={isFutureSession || session.skipped || isUpdatingSession}
              className={`flex-1 flex items-center justify-center gap-2 text-lg font-semibold transition-all duration-150 ${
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
                  <X className="w-5 h-5" />
                  Skip
                </>
              )}
            </Button>
            
            <Button
              variant="outline"
              onClick={() => onComplete(session)}
              disabled={isFutureSession || session.completed || isUpdatingSession}
              className={`flex-1 flex items-center justify-center gap-2 text-lg font-semibold transition-all duration-150 ${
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
                  <CheckCircle className="w-5 h-5" />
                  Done
                </>
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
} 