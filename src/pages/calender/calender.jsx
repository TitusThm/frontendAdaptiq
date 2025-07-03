import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { Calendar } from "../../components/ui/calendar";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog } from "../../components/ui/dialog";
import { DialogContent, DialogTitle } from "../../components/ui/dialog";
import { generateTrainingPlanWithAI } from "../../services/trainingPlanService";

export default function Calender() {
    const [input, setInput] = useState('');
    const [chatHistory, setChatHistory] = useState([
      {
        type: 'ai',
        content: "Hi! I'm Q, your AI sports assistant. I can help you with training plans, cycling, running, swimming, and performance optimization. Ask me anything about your fitness journey!"
      }
    ]);
    const [loading, setLoading] = useState(false);
    const [date, setDate] = useState(new Date());
    const [trainingPlans, setTrainingPlans] = useState({});
    const [selectedSession, setSelectedSession] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { token, user } = useAuth();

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

            const authHeader = `Bearer ${token}`;
            console.log('Auth header:', authHeader.substring(0, 50) + '...');
            
            // Create axios instance with default config
            const axiosInstance = axios.create({
                baseURL: 'http://localhost:3000',
                headers: {
                    'Authorization': authHeader,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });

            console.log('Fetching training plans...');
            const response = await axiosInstance.get('/api/training-plans');

            console.log('Training plans fetch successful:', response.data);
            // Convert array of training plans to object indexed by date
            const plansObject = {};
            response.data.forEach(plan => {
                plan.trainingSessions.forEach(session => {
                    const localDate = new Date(session.scheduledDate);
                    const dateStr = localDate.toLocaleDateString('en-CA');
                    plansObject[dateStr] = {
                        ...session, // Store the full session object!
                        color: getColorForType(session.type)
                    };
                });
            });
            setTrainingPlans(plansObject);

            // Only add mock data if we successfully fetched and have no plans
            if (Object.keys(plansObject).length === 0) {
                console.log('No existing plans found, adding mock data...');
                await addMockData(axiosInstance);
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
                return 'bg-blue-100 text-blue-800';
            case 'SWIMMING':
                return 'bg-purple-100 text-purple-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const sendMessage = async () => {
        if (!input.trim()) return;
        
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
            
            const response = await axios.post(
                'http://localhost:3000/api/chat/generate', 
                { message: input },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    withCredentials: true
                }
            );
            
            // Add AI response to chat history
            setChatHistory(prev => [...prev, { type: 'ai', content: response.data.response }]);
            setInput(''); // Clear input after successful send
        } catch (error) {
            console.error('Error sending message:', error);
            if (error.response) {
                if (error.response.status === 401) {
                    setChatHistory(prev => [...prev, 
                        { type: 'error', content: 'Your session has expired. Please log in again.' }
                    ]);
                    navigate('/login');
                } else {
                    const errorMessage = error.response.data.details 
                        ? `${error.response.data.error}: ${error.response.data.details}`
                        : error.response.data.error || 'Failed to get response from ChatGPT';
                    setChatHistory(prev => [...prev, { type: 'error', content: errorMessage }]);
                }
            } else if (error.request) {
                setChatHistory(prev => [...prev, 
                    { type: 'error', content: 'No response received from server. Please check if the backend is running.' }
                ]);
            } else {
                setChatHistory(prev => [...prev, 
                    { type: 'error', content: 'Failed to send request' }
                ]);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/training-plans/export', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/csv'
                },
                responseType: 'blob',
                withCredentials: true
            });

            // Create a blob URL and trigger download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'training-plan.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exporting training plan:', error);
            setChatHistory(prev => [...prev, 
                { 
                    type: 'error', 
                    content: 'Failed to export training plan. Please try again.'
                }
            ]);
        }
    };

    const handleImport = async () => {
        try {
            // Use user data from auth context instead of making an API call
            if (!user) {
                throw new Error('User data not available');
            }

            // Fetch user's questionnaire answers
            const answersResponse = await axios.get('http://localhost:3000/api/answers/user', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });

            if (!answersResponse.data || !answersResponse.data.data) {
                throw new Error('Failed to fetch questionnaire answers');
            }

            // Extract user data and answers
            const userData = user; // Use user from auth context
            const answers = Array.isArray(answersResponse.data.data) ? answersResponse.data.data : [];

            // Helper function to safely get answer value
            const getAnswerValue = (questionKey, defaultValue = '') => {
                const answer = answers.find(a => a.question === questionKey);
                if (!answer) return defaultValue;
                
                // Handle special case for sportsToImprove which is stored as a JSON string
                if (questionKey === 'sportsToImprove') {
                    try {
                        return JSON.parse(answer.answer);
                    } catch {
                        return defaultValue;
                    }
                }
                
                // Handle special case for eventDate to ensure it's in 2025
                if (questionKey === 'eventDate' && answer.answer) {
                    try {
                        const date = new Date(answer.answer);
                        // Set the year to 2025
                        date.setFullYear(2025);
                        return date.toISOString();
                    } catch {
                        return defaultValue;
                    }
                }
                
                return answer.answer;
            };

            // Log all the values we're using in the prompt
            const userAnswers = {
                fitnessStatus: getAnswerValue('fitnessStatus', 'beginner'),
                workoutFrequency: getAnswerValue('workoutFrequency', '3-4'),
                specialEvent: getAnswerValue('specialEvent', 'none'),
                eventDate: getAnswerValue('eventDate', ''),
                sportsToImprove: getAnswerValue('sportsToImprove', []),
                healthIssues: getAnswerValue('healthIssues', 'none')
            };

            console.log('Values being used in prompt:', userAnswers);

            const today = new Date().toISOString();

            // Create the prompt for ChatGPT with user's specific answers
            const prompt = `As an AI fitness expert, create a personalized training plan based on the following user profile and questionnaire responses:

User Profile:
- Fitness Status: ${userAnswers.fitnessStatus}
- Training Frequency: ${userAnswers.workoutFrequency} times per week
- Special Event: ${userAnswers.specialEvent}
- Special Event Date: ${userAnswers.eventDate}
- Sports to Improve: ${JSON.stringify(userAnswers.sportsToImprove)}
- Health Issues: ${userAnswers.healthIssues}

Please generate a structured training plan that matches our database schema in the following JSON format:

{
  "trainingPlan": {
    "scheduledDate": string, // ISO date for the plan start (should be ${today})
    "description": string, // Should mention the target event if one exists
    "goal": {
      "type": string, // Must be one of: "DISTANCE", "SESSION", "DURATION"
      "targetValue": number,
      "startDate": string, // ISO date (should be ${today})
      "endDate": string, // ISO date (should match the special event date if exists, otherwise 4 weeks)
      "targetTime": number // optional, relevant for events like marathons
    },
    "trainingSessions": [
      {
        "type": string, // Must be one of: "RUNNING", "CYCLING", "SWIMMING"
        "duration": number, // in minutes (minimum 1)
        "distance": number, // in kilometers (minimum 0.1)
        "scheduledDate": string, // ISO date (should be in the trainingsplan session)
        "intensity": string, // Must be one of: "ZONE1", "ZONE2", "ZONE3", "ZONE4", "ZONE5"
        "description": string,
        "completed": boolean
      }
    ]
  }
}

Important Requirements:
1. For a ${userAnswers.fitnessStatus} athlete, the plan should be challenging but achievable
2. The plan must contain ${userAnswers.workoutFrequency} training sessions per week (with rare exceptions for taper weeks).
3. If special event is specified (${userAnswers.specialEvent}), focus the plan on that event
5. Use the current date as the plan start date (${today})
6. The plan must end on the triathlon event date: ${userAnswers.eventDate}
7. All training sessions must fall within the start and end dates
8. Space sessions evenly across the week based on the chosen frequency
9. Include warm-up and cool-down in every session's description
10. Progressive overload must be implemented across the plan
11. For rest days, add a ZONE1 recovery session with minimum duration (1 min) and distance (0.1 km)
12. Each session must contain all required fields and use only allowed enum values

Heart Rate Zone Guidelines:
- ZONE1: Very light intensity, 50-60% of max heart rate, for recovery and warm-up
- ZONE2: Light intensity, 60-70% of max heart rate, for endurance building
- ZONE3: Moderate intensity, 70-80% of max heart rate, for aerobic capacity
- ZONE4: Hard intensity, 80-90% of max heart rate, for anaerobic threshold
- ZONE5: Maximum intensity, 90-100% of max heart rate, for peak performance

Please generate the complete training plan from ${today} through the event date as one valid JSON object, ready to be stored in a database. Output only the JSON — no extra explanation or markdown formatting.`;

            console.log('Prompt:', prompt);

            // Get the training plan from ChatGPT
            const chatResponse = await axios.post('http://localhost:3000/api/chat/generate', 
                { message: prompt },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    withCredentials: true
                }
            );

            if (!chatResponse.data || !chatResponse.data.response) {
                throw new Error('Failed to generate training plan from ChatGPT');
            }

            // Extract JSON from the response
            const responseText = chatResponse.data.response;
            let trainingPlanData;
            
            try {
                // Try to find JSON in the response
                const jsonMatch = responseText.match(/\{[\s\S]*\}/);
                if (!jsonMatch) {
                    throw new Error('No JSON found in the response');
                }
                
                // Clean the JSON string by removing comments and trailing commas
                const cleanedJson = jsonMatch[0]
                    .replace(/\/\/.*$/gm, '') // Remove single-line comments
                    .replace(/,\s*([}\]])/g, '$1') // Remove trailing commas
                    .replace(/\s+/g, ' '); // Normalize whitespace
                
                // Parse the cleaned JSON
                trainingPlanData = JSON.parse(cleanedJson);
                
                // Validate the structure
                if (!trainingPlanData.trainingPlan) {
                    throw new Error('Invalid training plan structure');
                }

                // Force scheduledDate to today
                trainingPlanData.trainingPlan.scheduledDate = new Date().toISOString();
                // Also force goal.startDate to match scheduledDate (today)
                if (trainingPlanData.trainingPlan.goal) {
                    trainingPlanData.trainingPlan.goal.startDate = trainingPlanData.trainingPlan.scheduledDate;
                }
            } catch (error) {
                console.error('Error parsing training plan:', error);
                console.error('Raw response:', responseText);
                throw new Error('Failed to parse training plan from ChatGPT response');
            }

            // Import the training plan
            const importResponse = await axios.post('http://localhost:3000/api/training-plans/import-from-json', 
                trainingPlanData,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    withCredentials: true
                }
            );

            // Add success message to chat history
            setChatHistory(prev => [...prev, 
                { 
                    type: 'ai', 
                    content: 'Training plan successfully generated and imported!'
                }
            ]);

            // Refresh the training plans
            fetchTrainingPlans();
        } catch (error) {
            console.error('Error importing training plan:', error);
            let errorMessage = 'Failed to import training plan. ';
            
            if (error.response) {
                errorMessage += error.response.data?.message || error.response.data?.error || 'Server error occurred.';
            } else if (error.request) {
                errorMessage += 'No response from server. Please check if the backend is running.';
            } else {
                errorMessage += error.message || 'Unknown error occurred.';
            }

            setChatHistory(prev => [...prev, 
                { 
                    type: 'error', 
                    content: errorMessage
                }
            ]);
        }
    };

    const handleGeneratePlan = async () => {
        setLoading(true);
        try {
            // Fetch user's questionnaire answers
            const answersResponse = await axios.get('http://localhost:3000/api/answers/user', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            const answers = Array.isArray(answersResponse.data.data) ? answersResponse.data.data : [];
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
            const result = await generateTrainingPlanWithAI({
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
            setChatHistory(prev => [...prev, {
                type: 'ai',
                content: 'A new training plan has been generated by Q!'
            }]);
            fetchTrainingPlans();
        } catch (error) {
            console.error('Error generating training plan:', error);
            setChatHistory(prev => [...prev, {
                type: 'error',
                content: 'Failed to generate a new training plan.'
            }]);
        } finally {
            setLoading(false);
        }
    };

    // Remove a session from the training plan (skip)
    const handleSkipSession = async (session) => {
        const dateStr = new Date(session.scheduledDate).toLocaleDateString('en-CA');
        try {
            // Update backend
            await axios.put(
              `http://localhost:3000/api/training-sessions/${session._id}`,
              { completed: false, skipped: true },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json'
                },
                withCredentials: true
              }
            );
            setTrainingPlans(prev => {
                const updated = { ...prev };
                if (updated[dateStr]) {
                  updated[dateStr] = { ...updated[dateStr], skipped: true, completed: false };
                }
                return updated;
              });
            } catch (error) {
              alert("Failed to update session: " + (error.response?.data?.error || error.message));
            }
            setSelectedSession(null);
            setIsModalOpen(false);
    };

    // Mark a session as completed
    const handleCompleteSession = async (session) => {
        const dateStr = new Date(session.scheduledDate).toLocaleDateString('en-CA');
        try {
          // Update backend
          await axios.put(
            `http://localhost:3000/api/training-sessions/${session._id}`,
            { completed: true, skipped: false },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              withCredentials: true
            }
          );
          // Update frontend state
          setTrainingPlans(prev => {
            const updated = { ...prev };
            if (updated[dateStr]) {
              updated[dateStr] = { ...updated[dateStr], completed: true, skipped: false };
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
        <div className="flex h-[calc(100vh-4rem)] gap-6 p-6">
            {/* Left side - Chat Interface */}
            <div className="w-1/3 flex flex-col bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-bold mb-6 text-center">
                    <span className="text-black">ASK </span>
                    <span className="text-purple-600">Q</span>
                </h2>
                <div className="flex-1 overflow-auto mb-6 space-y-4">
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
                </div>
                <div className="flex gap-4">
                    <Input
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        className="flex-1"
                        placeholder="Ask about your training plan..."
                        onKeyPress={e => e.key === 'Enter' && sendMessage()}
                    />
                    <Button 
                        onClick={sendMessage}
                        disabled={loading || !input.trim()}
                        className="bg-purple-600 hover:bg-purple-700"
                    >
                        {loading ? 'Sending...' : 'Ask'}
                    </Button>
                </div>
            </div>

            {/* Right side - Calendar View */}
            <div className="flex-1 bg-white rounded-lg shadow-lg p-6">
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
                    <div className="grid grid-cols-7 gap-4 mb-4">
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                            <div key={day} className="text-center font-medium text-gray-500">
                                {day}
                            </div>
                        ))}
                    </div>
                    
                    <div className="grid grid-cols-7 gap-4">
                        {Array.from({ length: 35 }, (_, i) => {
                            // Get the first day of the current month
                            const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
                            // Calculate the day offset to start the calendar grid
                            const startOffset = firstDayOfMonth.getDay();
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
                                        min-h-[100px] p-2 rounded-lg relative cursor-pointer
                                        ${!isCurrentMonth ? 'text-gray-300' : ''}
                                        ${isSelected ? 'ring-2 ring-purple-600' : ''}
                                        ${isToday ? 'bg-orange-50 ring-2 ring-orange-400' : ''}
                                        ${hasTraining ? trainingPlans[dateStr].color : 'hover:bg-gray-50'}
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
                                    <span className="absolute top-2 left-2 font-medium">
                                        {d.getDate()}
                                    </span>
                                    {hasTraining && (
                                        <div className="mt-6 text-sm">
                                            {trainingPlans[dateStr].type}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="flex justify-end gap-4 mt-4">
                    <Button variant="outline" onClick={handleGeneratePlan} disabled={loading}>
                        {loading ? 'Generating...' : 'Create new plan'}
                    </Button>
                    <Button variant="outline" onClick={handleExport}>Export</Button>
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
    );
}

// Modal component
function TrainingSessionModal({ session, open, onClose, onSkip, onComplete }) {
    if (!session) return null;
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent>
                <DialogTitle>Training Session Details</DialogTitle>
                <button onClick={onClose} className="absolute top-4 right-4 text-4xl"></button>
                <div className="mt-4 space-y-4">
                    <div>
                        <span className="block text-lg font-bold text-purple-700 mb-2">{session.type}</span>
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
                        <b>Status:</b> {session.skipped ? <span className="text-red-600 font-semibold">Skipped</span> : session.completed ? <span className="text-green-600 font-semibold">Completed</span> : <span className="text-yellow-600 font-semibold">Planned</span>}
                    </div>
                </div>
                <div className="flex justify-center mt-6 gap-4">
                    <Button
                        variant="destructive"
                        onClick={() => onSkip(session)}
                        className="flex items-center gap-2 bg-red-100 text-red-700 hover:bg-red-200 border border-red-300"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        Skip
                    </Button>
                    <Button
                        variant="success"
                        onClick={() => onComplete(session)}
                        className="flex items-center gap-2 bg-green-100 text-green-700 hover:bg-green-200 border border-green-300"
                        disabled={session.completed}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        {session.completed ? 'Completed' : 'Complete'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}