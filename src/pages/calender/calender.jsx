import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { Calendar } from "../../components/ui/calendar";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Calender() {
    const [input, setInput] = useState('');
    const [chatHistory, setChatHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [date, setDate] = useState(new Date());
    const [trainingPlans, setTrainingPlans] = useState({});
    const navigate = useNavigate();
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

    // Fetch training plans from backend
    useEffect(() => {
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
                    // Process each training session in the plan
                    plan.trainingSessions.forEach(session => {
                        // Convert to local date and format as YYYY-MM-DD
                        const localDate = new Date(session.scheduledDate);
                        const dateStr = localDate.toLocaleDateString('en-CA'); // This formats as YYYY-MM-DD in local timezone
                        plansObject[dateStr] = {
                            type: session.description,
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

        // Add mock data for June 10, 2025
        const addMockData = async (axiosInstance) => {
            try {
                if (!token || !user) {
                    console.log('No token or user available, skipping mock data');
                    return;
                }

                console.log('Adding mock training plan...');
                const mockDate = new Date('2025-06-20T12:00:00'); // Set to noon to avoid timezone issues
                
                // Create training plan with a single training session
                await axiosInstance.post('/api/training-plans', {
                    scheduledDate: mockDate.toISOString(),
                    description: 'Weekly Training Plan'
                });
                
                console.log('Mock data added successfully');
                fetchTrainingPlans(); // Refresh the plans after adding mock data
            } catch (error) {
                console.error('Error adding mock data:', error);
                console.error('Error response:', error.response);
                console.error('Request headers:', error.config?.headers);
                
                if (error.response?.status === 401) {
                    const storedToken = localStorage.getItem('authToken');
                    console.log('401 error in mock data - Stored token:', storedToken ? storedToken.substring(0, 50) + '...' : 'missing');
                    console.log('401 error in mock data - Context token:', token ? token.substring(0, 50) + '...' : 'missing');
                    return;
                } else if (error.response?.data?.details) {
                    console.error('Error details:', error.response.data.details);
                    setChatHistory(prev => [...prev, 
                        { 
                            type: 'error', 
                            content: `Failed to add training plan: ${error.response.data.details}`
                        }
                    ]);
                }
            }
        };

        // Only fetch if we have authentication
        if (token && user) {
            console.log('Starting fetch with token:', token.substring(0, 50) + '...');
            fetchTrainingPlans();
        } else {
            console.log('Skipping fetch - no token or user');
        }
    }, [token, user, navigate]);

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
                            <p className="whitespace-pre-wrap">{message.content}</p>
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
                            const hasTraining = dateStr in trainingPlans;

                            return (
                                <div
                                    key={i}
                                    className={`
                                        min-h-[100px] p-2 rounded-lg relative cursor-pointer
                                        ${!isCurrentMonth ? 'text-gray-300' : ''}
                                        ${isSelected ? 'ring-2 ring-purple-600' : ''}
                                        ${hasTraining ? trainingPlans[dateStr].color : 'hover:bg-gray-50'}
                                    `}
                                    onClick={() => setDate(new Date(d))}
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

                <div className="flex justify-end mt-4">
                    <Button variant="outline" onClick={handleExport}>Export</Button>
                </div>
            </div>
        </div>
    );
}