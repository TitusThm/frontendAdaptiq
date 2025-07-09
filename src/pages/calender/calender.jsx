import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { ChevronLeft, ChevronRight, Crown, Calendar as CalendarIcon, Footprints, Bike, Waves, Layers, Moon, CheckCircle, X, Undo2 } from "lucide-react";
import { Dialog } from "../../components/ui/dialog";
import { DialogContent, DialogTitle } from "../../components/ui/dialog";
import {
  getTrainingPlans,
  exportTrainingPlanICS,
  generateTrainingPlanWithAI,
  updateTrainingSession
} from "../../services/trainingPlanService";
import { sendChatMessage } from "../../services/chatService";
import { getUser } from "../../api/user/user";
import { isPremiumUser, handlePremiumError, PREMIUM_FEATURES } from "../../utils/premiumHelper";
import { formatSessionType, formatIntensity } from "../../utils/formatters";

export default function Calender() {
    const [input, setInput] = useState('');
    const [chatHistory, setChatHistory] = useState([
      {
        type: 'ai',
        content: "Hi! I'm Q, your AI sports assistant. I can help you with training plans, cycling, running, swimming, and performance optimization. Ask me anything about your fitness journey!"
      }
    ]);
    const [loading, setLoading] = useState(false); // for chat
    const [planLoading, setPlanLoading] = useState(false); // for plan generation overlay
    const [date, setDate] = useState(new Date());
    const [trainingPlans, setTrainingPlans] = useState({});
    const [selectedSession, setSelectedSession] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [userData, setUserData] = useState(null);
    const [showPremiumModal, setShowPremiumModal] = useState(false);
    const [premiumModalTrigger, setPremiumModalTrigger] = useState('chat'); // 'chat' or 'export'
    const navigate = useNavigate();
    const location = useLocation();
    const { token, user } = useAuth();

    // Check if user is premium using helper utility
    const isPremium = isPremiumUser(userData);

    // Fetch user data to check subscription status
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const data = await getUser();
                setUserData(data);
            } catch (error) {
                console.error('Failed to fetch user data:', error);
            }
        };

        if (user) {
            fetchUserData();
        }
    }, [user]);

    // Check authentication
    useEffect(() => {
        console.log('Auth check - Token:', token ? 'present' : 'missing');
        console.log('Auth check - User:', user ? 'present' : 'missing');
        console.log('Local Storage Token:', localStorage.getItem('authToken') ? 'present' : 'missing');
        
        if (!token || !user) {
            console.log('Redirecting to login due to missing auth');
            navigate('/login');
            return;
        }
    }, [token, user, navigate]);

    // Fetch training plans function
    const fetchTrainingPlans = async () => {
        try {
            if (!token || !user) {
                console.log('No token or user available, skipping fetch');
                return;
            }

            const plans = await getTrainingPlans(token);
            // Convert array of training plans to object indexed by date
            const plansObject = {};
            plans.forEach(plan => {
                plan.trainingSessions.forEach(session => {
                    const localDate = new Date(session.scheduledDate);
                    const dateStr = localDate.toLocaleDateString('en-CA');
                    
                    // Check if this session is on the goal's end date (race day)
                    const isOnGoalEndDate = plan.goal && plan.goal.endDate && 
                        new Date(plan.goal.endDate).toLocaleDateString('en-CA') === dateStr;
                    
                    const isRaceDay = session.isRaceDay || isOnGoalEndDate;
                    
                    plansObject[dateStr] = {
                        ...session, // Store the full session object!
                        isRaceDay: isRaceDay, // Update the isRaceDay flag
                        color: isRaceDay ? 'bg-purple-100 text-purple-800 border-2 border-purple-400' : getColorForType(session.type)
                    };
                });

                // Race day detection is now handled automatically by checking goal end date
            });
            setTrainingPlans(plansObject);

            // Only add mock data if we successfully fetched and have no plans
            if (Object.keys(plansObject).length === 0) {
                console.log('No existing plans found, adding mock data...');
                // Optionally handle mock data
            }
        } catch (error) {
            console.error('Error fetching training plans:', error);
            console.error('Error response:', error.response);
            console.error('Request headers:', error.config?.headers);
            
            if (error.response?.status === 401) {
                const storedToken = localStorage.getItem('authToken');
                console.log('401 error - Stored token:', storedToken ? storedToken.substring(0, 50) + '...' : 'missing');
                console.log('401 error - Context token:', token ? token.substring(0, 50) + '...' : 'missing');
                
                if (!storedToken) {
                    console.log('No token in localStorage, redirecting to login...');
                    navigate('/login');
                    return;
                }

                if (storedToken !== token) {
                    console.log('Token mismatch detected, reloading page...');
                    window.location.reload();
                    return;
                }
                
                console.log('Token invalid, redirecting to login...');
                navigate('/login');
            }
        }
    };

    // Initial fetch of training plans
    useEffect(() => {
        // Only fetch if we have authentication
        if (token && user) {
            console.log('Starting fetch with token:', token.substring(0, 50) + '...');
            fetchTrainingPlans();
        } else {
            console.log('Skipping fetch - no token or user');
        }
    }, [token, user, navigate]);

    // Effect: Open session modal if session query param is present
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const sessionId = params.get('session');
        if (sessionId && trainingPlans && Object.values(trainingPlans).length > 0) {
            // Find the session by _id
            const session = Object.values(trainingPlans).find(s => s._id === sessionId);
            if (session) {
                setSelectedSession(session);
                setIsModalOpen(true);
            }
        }
    }, [location.search, trainingPlans]);

    const getColorForType = (type) => {
        switch (type) {
            case 'RUNNING':
                return 'bg-green-100 text-green-800';
            case 'CYCLING':
                return 'bg-yellow-100 text-yellow-800';
            case 'SWIMMING':
                return 'bg-blue-100 text-blue-800';
            case 'MULTI_SPORT':
                return 'bg-orange-100 text-orange-800';
            case 'REST':
                return 'bg-gray-100 text-gray-800';
            case 'REST_DAY':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-yellow-100 text-yellow-800';
        }
    };

    const getIconForType = (type) => {
        switch (type) {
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
    };

    const sendMessage = async () => {
        if (!input.trim()) return;
        
        // Check for premium access before sending message
        if (!isPremium) {
            setPremiumModalTrigger('chat');
            setShowPremiumModal(true);
            return;
        }
        
        try {
            setLoading(true);
            
            if (!token) {
                setChatHistory(prev => [...prev, 
                    { type: 'error', content: 'You must be logged in to use this feature' }
                ]);
                navigate('/login');
                return;
            }

            // Add user message to chat history
            setChatHistory(prev => [...prev, { type: 'user', content: input }]);
            
            const response = await sendChatMessage({ input, token });
            setChatHistory(prev => [...prev, { type: 'ai', content: response.response }]);
            setInput(''); // Clear input after successful send
        } catch (error) {
            console.error('Error sending message:', error);
            
            // Use helper function for standardized premium error handling
            const errorHandled = handlePremiumError(error, setShowPremiumModal, navigate, setChatHistory);
            
            if (!errorHandled) {
                // Handle all other errors with user-friendly messages
                const userMessage = error.userMessage || error.message || 'Failed to send message. Please try again.';
                setChatHistory(prev => [...prev, { type: 'error', content: userMessage }]);
            }
        } finally {
            setLoading(false);
        }
    };

    // Handle input key press
    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            if (!isPremium) {
                setPremiumModalTrigger('chat');
                setShowPremiumModal(true);
            } else {
                sendMessage();
            }
        }
    };

    // Export ICS
    const handleExport = async () => {
        // Check for premium access before exporting
        if (!isPremium) {
            setPremiumModalTrigger('export');
            setShowPremiumModal(true);
            return;
        }

        try {
            const data = await exportTrainingPlanICS(token);
            const blob = new Blob([data], { type: 'text/calendar' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'training-plan.ics');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exporting .ics calendar:', error);
            setChatHistory(prev => [
              ...prev,
              {
                type: 'error',
                content: 'Failed to export training calendar. Please try again.'
              }
            ]);
        }
    };


    const handleGeneratePlan = async () => {
        setPlanLoading(true);
        try {
            // Fetch user's questionnaire answers
            const plans = await getTrainingPlans(token);
            // If you want the training plan's answers, extract them from the plan object:
            const answers = Array.isArray(plans[0]?.answers) ? plans[0].answers : [];
            const getAnswerValue = (questionKey, defaultValue = '') => {
                const answer = answers.find(a => a.question === questionKey);
                if (!answer) return defaultValue;
                if (questionKey === 'sportsToImprove') {
                    try { return JSON.parse(answer.answer); } catch { return defaultValue; }
                }
                if (questionKey === 'eventDate' && answer.answer) {
                    try {
                        const date = new Date(answer.answer);
                        date.setFullYear(2025);
                        return date.toISOString();
                    } catch { return defaultValue; }
                }
                return answer.answer;
            };
            const userAnswers = {
                fitnessstatus: getAnswerValue('fitnessStatus', 'beginner'),
                workoutfrequency: getAnswerValue('workoutFrequency', '3-4'),
                specialevent: getAnswerValue('specialEvent', 'none'),
                eventdate: getAnswerValue('eventDate', ''),
                sportstoimprove: getAnswerValue('sportsToImprove', ''),
                healthissues: getAnswerValue('healthIssues', 'none'),
                targettime: getAnswerValue('targetTime', '4:00:00')
            };
            const today = new Date().toISOString().split('T')[0];
            await generateTrainingPlanWithAI({
                fitnessstatus: userAnswers.fitnessstatus,
                workoutfrequency: userAnswers.workoutfrequency,
                specialevent: userAnswers.specialevent,
                eventdate: userAnswers.eventdate,
                sportstoimprove: userAnswers.sportstoimprove,
                healthissues: userAnswers.healthissues,
                targettime: userAnswers.targettime,
                today,
                token
            });
            await fetchTrainingPlans(); // Ensure this is awaited so loading stays until plans are fetched
        } catch (error) {
            console.error('Error generating training plan:', error);
            setChatHistory(prev => [...prev, {
                type: 'error',
                content: 'Failed to generate a new training plan.'
            }]);
        } finally {
            setPlanLoading(false);
        }
    };

    /**
     * Toggles session skip status (skip ↔ planned)
     * - If session is planned → marks as skipped
     * - If session is skipped → marks as planned (undo)
     * - Always clears linked activity when skipping/undoing
     * - Only works for sessions on or before today
     */
    const handleSkipSession = async (session) => {
        const dateStr = new Date(session.scheduledDate).toLocaleDateString('en-CA');
        const isSkipping = !session.skipped; // Toggle: false → true (skip), true → false (undo)
        
        try {
            await updateTrainingSession(token, session._id, { 
                completed: false, 
                skipped: isSkipping,
                activity: null // Always clear activity when skipping or undoing skip
            });
            setTrainingPlans(prev => {
                const updated = { ...prev };
                if (updated[dateStr]) {
                  updated[dateStr] = { ...updated[dateStr], skipped: isSkipping, completed: false };
                }
                return updated;
              });
            } catch (error) {
              alert("Failed to update session: " + (error.response?.data?.error || error.message));
            }
            setSelectedSession(null);
            setIsModalOpen(false);
    };

    /**
     * Toggles session completion status (complete ↔ planned)
     * - If session is planned → marks as completed
     * - If session is completed → marks as planned (undo)
     * - Preserves linked activity when completing, clears when undoing
     * - Always resets skipped status to false
     * - Only works for sessions on or before today
     */
    const handleCompleteSession = async (session) => {
        const dateStr = new Date(session.scheduledDate).toLocaleDateString('en-CA');
        const isCompleting = !session.completed; // Toggle: false → true (complete), true → false (undo)
        
        try {
          await updateTrainingSession(token, session._id, { 
            completed: isCompleting, 
            skipped: false,
            activity: isCompleting ? session.activity : null // Keep activity if completing, clear if undoing
          });
          // Update frontend state
          setTrainingPlans(prev => {
            const updated = { ...prev };
            if (updated[dateStr]) {
              updated[dateStr] = { ...updated[dateStr], completed: isCompleting, skipped: false };
            }
            return updated;
          });
        } catch (error) {
          alert("Failed to update session: " + (error.response?.data?.error || error.message));
        }
        setSelectedSession(null);
        setIsModalOpen(false);
      };

    return (
        <>
            {/* Loading Popup Overlay for plan generation only */}
            {planLoading && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 flex flex-col items-center">
                        <svg className="animate-spin h-8 w-8 text-purple-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                        </svg>
                        <span className="text-lg font-semibold text-purple-700">Generating your training plan...</span>
                    </div>
                </div>
            )}

            {/* Premium Required Modal */}
            {showPremiumModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-md mx-4 text-center">
                        <div className="flex justify-center mb-4">
                            <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-full p-4">
                                <Crown className="w-8 h-8 text-white" />
                            </div>
                        </div>
                        <h3 className="text-2xl font-bold mb-4 text-gray-800">
                            {premiumModalTrigger === 'chat' ? 'ASK Q' : 'Calendar Export'}
                        </h3>
                        <p className="text-gray-600 mb-6">
                            {premiumModalTrigger === 'chat' ? (
                                input.trim() ? (
                                    <>Great question! The AI Sports Assistant Q is available for Premium users only. 
                                    Upgrade now to get personalized answers to "<em>{input.length > 50 ? input.substring(0, 50) + '...' : input}</em>" and all your other fitness questions!</>
                                ) : (
                                    <>The AI Sports Assistant Q is available for Premium users only. 
                                    Upgrade now to get personalized training advice and answers to all your fitness questions!</>
                                )
                            ) : (
                                <>Export your training plan as an ICS file to add it to your personal calendar. 
                                This premium feature lets you keep all your training sessions organized across all your devices!</>
                            )}
                        </p>
                        <div className="flex gap-3 justify-center">
                            <Button 
                                variant="outline" 
                                onClick={() => setShowPremiumModal(false)}
                                className="px-6"
                            >
                                Cancel
                            </Button>
                            <Button 
                                onClick={() => {
                                    setShowPremiumModal(false);
                                    navigate('/premium');
                                }}
                                className="bg-purple-600 hover:bg-purple-700 px-6"
                            >
                                <Crown className="w-4 h-4 mr-2" />
                                {premiumModalTrigger === 'chat' ? 'Unlock AI Assistant' : 'Enable Calendar Export'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex flex-1 gap-6 p-6 max-w-[2000px] mx-auto">
                {/* Left side - Chat Interface */}
                <div className="w-1/3 flex flex-col bg-white rounded-lg shadow-lg p-6 relative max-h-[80vh] min-h-[500px]">
                    <h2 className="text-2xl font-bold mb-6 text-center">
                        <span className="text-black">ASK </span>
                        <span className="text-purple-600">Q</span>
                    </h2>
                    <div className="flex-1 overflow-y-auto space-y-4 min-h-0 pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                        {chatHistory.map((message, index) => (
                            <div 
                                key={index} 
                                className={`rounded-lg p-4 ${
                                    message.type === 'user' 
                                        ? 'bg-purple-50 ml-8' 
                                        : message.type === 'error'
                                            ? 'bg-red-50 text-red-800'
                                            : 'bg-gray-50 mr-8'
                                }`}
                            >
                                <strong className="block mb-2 text-purple-600">
                                    {message.type === 'user' ? 'You' : message.type === 'error' ? 'Error' : 'Q'}:
                                </strong>
                                <p className="whitespace-pre-wrap">
                                    {typeof message.content === 'object'
                                        ? (message.content.output_text || JSON.stringify(message.content, null, 2))
                                        : message.content}
                                </p>
                            </div>
                        ))}
                        {/* Add some bottom padding to ensure last message isn't hidden behind input */}
                        <div className="h-4"></div>
                    </div>
                    
                    {/* Sticky input at bottom */}
                    <div className="mt-4 flex gap-4 relative bg-white border-t pt-4">
                        <Input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            className="flex-1"
                            placeholder="Ask about your training plan..."
                            onKeyPress={handleKeyPress}
                        />
                        <div className="relative">
                            <Button 
                                onClick={() => isPremium ? sendMessage() : (setPremiumModalTrigger('chat'), setShowPremiumModal(true))}
                                disabled={loading || (isPremium && !input.trim())}
                                className="bg-purple-600 hover:bg-purple-700"
                            >
                                {loading ? 'Sending...' : 'Ask'}
                            </Button>
                            {!isPremium && input.trim() && (
                                <div className="absolute top-full right-0 mt-2 bg-purple-600 text-white text-xs px-3 py-2 rounded-lg shadow-lg z-20 whitespace-nowrap">
                                    <div className="absolute -top-1 right-4 w-2 h-2 bg-purple-600 rotate-45"></div>
                                    <Crown className="w-3 h-3 inline mr-1" />
                                    Premium feature - Click to upgrade!
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right side - Calendar View */}
                <div className="flex-1 bg-white rounded-lg shadow-lg p-6 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">Training Calendar</h2>
                        <div className="flex items-center gap-4">
                            <Button 
                                variant="outline" 
                                size="icon"
                                className="h-10 w-10 rounded-full border-none"
                                onClick={() => setDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1))}
                            >
                                <ChevronLeft className="h-6 w-6" />
                            </Button>
                            <span className="text-lg font-medium">
                                {date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                            </span>
                            <Button 
                                variant="outline" 
                                size="icon"
                                className="h-10 w-10 rounded-full border-none"
                                onClick={() => setDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1))}
                            >
                                <ChevronRight className="h-6 w-6" />
                            </Button>
                        </div>
                    </div>
                    
                    <div className="calendar-wrapper">
                        <div>
                            <div className="grid grid-cols-7 gap-2 md:gap-4 mb-2 md:mb-4">
                                {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((day) => (
                                    <div key={day} className="text-center font-medium text-gray-500 text-sm md:text-base">
                                        {day}
                                    </div>
                                ))}
                            </div>
                            <div className="grid grid-cols-7 gap-2 md:gap-4">
                                {Array.from({ length: 42 }, (_, i) => {
                                    // Get the first day of the current month
                                    const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
                                    // Calculate the day offset to start the calendar grid (Monday = 0)
                                    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
                                    // Calculate the actual date for this grid position
                                    const d = new Date(date.getFullYear(), date.getMonth(), i - startOffset + 1);
                                    const dateStr = d.toLocaleDateString('en-CA'); // Use consistent date formatting
                                    const isCurrentMonth = d.getMonth() === date.getMonth();
                                    const isSelected = d.toDateString() === date.toDateString();
                                    const isToday = d.toDateString() === new Date().toDateString();
                                    const hasTraining = dateStr in trainingPlans;

                                    return (
                                        <div
                                            key={i} 
                                            className={`
                                                h-16 md:h-20 p-1 md:p-2 rounded-lg relative cursor-pointer break-words
                                                ${!isCurrentMonth ? '!text-gray-400' : ''} 
                                                ${isSelected ? 'ring-2 ring-purple-600' : ''}
                                                ${isToday ? 'ring-2 ring-red-400' : ''}
                                                ${hasTraining ? (
                                                    trainingPlans[dateStr].isRaceDay 
                                                        ? 'bg-purple-100 text-purple-800 border-2 border-purple-400 shadow-lg' 
                                                        : trainingPlans[dateStr].color
                                                ) : 'hover:bg-gray-50'}
                                            `}
                                            onClick={() => {
                                                if (hasTraining) {
                                                    const session = { ...trainingPlans[dateStr], scheduledDate: d.toISOString() };
                                                    setSelectedSession(session);
                                                    setIsModalOpen(true);
                                                } else {
                                                    setDate(new Date(d));
                                                }
                                            }}
                                        >
                                            <div className="absolute top-1 md:top-2 left-1 md:left-2 right-1 md:right-2 flex justify-between items-center">
                                                <span className="font-medium text-sm md:text-base">
                                                    {d.getDate()}
                                                </span>
                                                {hasTraining && (
                                                    trainingPlans[dateStr].isRaceDay 
                                                        ? <Crown className="w-3 h-3 text-purple-600" />
                                                        : getIconForType(trainingPlans[dateStr].type)
                                                )}
                                            </div>
                                            {hasTraining && (
                                                <div className={`mt-5 md:mt-6 text-[10px] md:text-sm line-clamp-2 ${
                                                    trainingPlans[dateStr].isRaceDay ? 'font-bold' : ''
                                                }`} title={trainingPlans[dateStr].title || formatSessionType(trainingPlans[dateStr].type)}>
                                                    {trainingPlans[dateStr].title || formatSessionType(trainingPlans[dateStr].type)}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 mt-6 pt-4 border-t">
                        {/* <Button variant="outline" onClick={handleGeneratePlan} disabled={loading}>
                            {loading ? 'Generating...' : 'Create new plan'}
                        </Button> */}
                        <div className="relative group">
                            <Button 
                                variant="outline" 
                                onClick={handleExport}
                                className="flex items-center gap-2"
                            >
                                <CalendarIcon className="w-4 h-4" />
                                Export
                            </Button>
                            {!isPremium && (
                                <div className="absolute top-full right-0 mt-2 bg-purple-600 text-white text-xs px-3 py-2 rounded-lg shadow-lg z-20 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                    <div className="absolute -top-1 right-4 w-2 h-2 bg-purple-600 rotate-45"></div>
                                    <Crown className="w-3 h-3 inline mr-1" />
                                    Premium feature - Click to upgrade!
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <TrainingSessionModal
                    session={selectedSession}
                    open={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSkip={handleSkipSession}
                    onComplete={handleCompleteSession}
                />
            </div>
        </>
    );
}

/**
 * Training Session Modal Component
 * 
 * Displays session details and provides action buttons for status management:
 * - FUTURE SESSIONS: View-only (buttons disabled)
 * - TODAY/PAST SESSIONS: Full editing capability
 *   • Skip button: Red "Skip" → Orange "Undo" (toggles skip status)
 *   • Done button: Green "Done" → Orange "Undo" (toggles completion status)
 * - RACE DAYS: No action buttons (special events)
 * 
 * Button colors indicate action type:
 * - Green: Mark as completed
 * - Red: Mark as skipped  
 * - Orange: Undo any previous action (return to planned state)
 */
function TrainingSessionModal({ session, open, onClose, onSkip, onComplete }) {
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
            <DialogContent className={isRaceDay ? 'border-purple-400 border-2' : ''}>
                <DialogTitle className={isRaceDay ? 'text-purple-800' : ''}>
                    {isRaceDay ? '🏆 Race Day Event Details' : 'Training Session Details'}
                </DialogTitle>
                <button onClick={onClose} className="absolute top-4 right-4 text-4xl"></button>
                <div className="mt-4 space-y-4">
                    <div>
                        <span className={`block text-lg font-bold mb-2 ${
                            isRaceDay ? 'text-purple-700' : 'text-purple-700'
                        }`}>
                            {session.title || formatSessionType(session.type)}
                        </span>
                        <span className="block text-gray-500">{new Date(session.scheduledDate).toLocaleDateString()}</span>
                    </div>
                    <div>
                        <b>Description:</b>
                        <div className="mt-1">{session.description || "No description provided."}</div>
                    </div>
                    <div>
                        <b>Distance:</b> {session.distance ? `${session.distance} km` : "—"}
                    </div>
                    <div>
                        <b>Time:</b> {session.duration ? `${session.duration} min` : "—"}
                    </div>
                    <div>
                        <b>Intensity:</b> {session.intensity ? formatIntensity(session.intensity) : "—"}
                    </div>
                    <div>
                        <b>Status:</b> {session.skipped ? <span className="text-red-600 font-semibold">Skipped</span> : session.completed ? <span className="text-green-600 font-semibold">Completed</span> : <span className="text-yellow-600 font-semibold">Planned</span>}
                    </div>
                    
                    {/* Show message for race day events */}
                    {isRaceDay && (
                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mt-4">
                            <div className="flex items-center space-x-2">
                                <Crown className="w-5 h-5 text-purple-600" />
                                <p className="text-purple-800 text-sm font-medium">
                                    This is your race day! This special event cannot be marked as completed or skipped through the calendar. 
                                    Good luck with your {session.title?.toLowerCase().replace('race day - ', '') || 'event'}!
                                </p>
                            </div>
                        </div>
                    )}
                    
                    {/* Show message for future sessions */}
                    {isFutureSession && !isRaceDay && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                            <div className="flex items-center space-x-2">
                                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="text-blue-800 text-sm font-medium">
                                    This is a future training session. You can only mark sessions as completed or skipped on or after their scheduled date.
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
                            disabled={isFutureSession}
                            className={`flex-1 flex items-center justify-center gap-2 text-lg font-semibold transition-all duration-150 ${
                                isFutureSession
                                    ? 'bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed opacity-70 hover:bg-gray-200'
                                    : session.skipped
                                        ? 'border-orange-600 text-orange-700 hover:bg-orange-600 hover:text-white hover:shadow-lg'
                                        : 'border-red-600 text-red-700 hover:bg-red-600 hover:text-white hover:shadow-lg'
                            }`}
                            title={
                                isFutureSession
                                    ? 'You can only mark this session as skipped on or after the scheduled date.'
                                    : session.skipped
                                        ? 'Mark as incomplete (undo skip)'
                                        : session.completed
                                            ? 'Change status from completed to skipped'
                                            : 'Mark as skipped'
                            }
                        >
                            {session.skipped ? (
                                <>
                                    <Undo2 className="w-5 h-5" />
                                    Undo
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
                            disabled={isFutureSession}
                            className={`flex-1 flex items-center justify-center gap-2 text-lg font-semibold transition-all duration-150 ${
                                isFutureSession
                                    ? 'bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed opacity-70 hover:bg-gray-200'
                                    : session.completed
                                        ? 'border-orange-600 text-orange-700 hover:bg-orange-600 hover:text-white hover:shadow-lg'
                                        : 'border-green-600 text-green-700 hover:bg-green-600 hover:text-white hover:shadow-lg'
                            }`}
                            title={
                                isFutureSession
                                    ? 'You can only mark this session as done on or after the scheduled date.'
                                    : session.completed
                                        ? 'Mark as incomplete (undo completion)'
                                        : 'Mark as done'
                            }
                        >
                            {session.completed ? (
                                <>
                                    <Undo2 className="w-5 h-5" />
                                    Undo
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