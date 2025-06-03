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
    const navigate = useNavigate();
    const { token } = useAuth();

    // Training plan data (mock data - replace with actual data from your backend)
    const trainingPlan = {
        "2025-07-01": { type: "Easy Run", color: "bg-green-100 text-green-800" },
        "2025-07-03": { type: "Intervals", color: "bg-red-100 text-red-800" },
        "2025-07-04": { type: "Stretching", color: "bg-green-100 text-green-800" },
        "2025-07-07": { type: "Long Run", color: "bg-purple-100 text-purple-800" },
        "2025-07-11": { type: "Easy Run", color: "bg-green-100 text-green-800" },
        "2025-07-12": { type: "Steady Run", color: "bg-blue-100 text-blue-800" },
        "2025-07-14": { type: "Taper", color: "bg-gray-100 text-gray-800" },
        "2025-07-17": { type: "Half Marathon", color: "bg-purple-500 text-white" }
    };

    // Check authentication on component mount
    useEffect(() => {
        if (!token) {
            navigate('/login');
        }
    }, [navigate, token]);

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
                    <div className="flex items-center gap-2">
                        <Button 
                            variant="outline" 
                            size="icon"
                            className="h-8 w-8 border-none"
                            onClick={() => setDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1))}
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button 
                            variant="outline" 
                            size="icon"
                            className="h-8 w-8 border-none"
                            onClick={() => setDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1))}
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
                
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md"
                    classNames={{
                        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                        month: "space-y-4",
                        caption: "flex justify-center pt-1 relative items-center",
                        caption_label: "text-sm font-medium",
                        nav: "space-x-1 flex items-center",
                        nav_button: "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
                        nav_button_previous: "absolute left-1",
                        nav_button_next: "absolute right-1",
                        table: "w-full border-collapse space-y-1",
                        head_row: "flex",
                        head_cell: "text-muted-foreground rounded-md w-8 font-normal text-[0.8rem]",
                        row: "flex w-full mt-2",
                        cell: "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-accent",
                        day: "h-8 w-8 p-0 font-normal aria-selected:opacity-100",
                        day_range_end: "day-range-end",
                        day_selected: "bg-purple-600 text-white hover:bg-purple-600 hover:text-white focus:bg-purple-600 focus:text-white",
                        day_today: "bg-accent text-accent-foreground",
                        day_outside: "text-muted-foreground opacity-50",
                        day_disabled: "text-muted-foreground opacity-50",
                        day_hidden: "invisible"
                    }}
                />

                {/* Training details for selected date */}
                {date && (
                    <div className="mt-6">
                        <h3 className="text-lg font-semibold mb-2">
                            {date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                        </h3>
                        <p className="text-gray-500">
                            {trainingPlan[date.toISOString().split('T')[0]] 
                                ? trainingPlan[date.toISOString().split('T')[0]].type
                                : 'No training scheduled for this day'
                            }
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}