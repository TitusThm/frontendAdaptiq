import { useState } from "react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { sendChatMessage } from "../../api/chatBot/chat";
import { toast } from "sonner";
import { handlePremiumError } from "../../utils/premiumHelper";
import { useNavigate } from "react-router-dom";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

export default function ChatInterface({ 
  token, 
  isPremium, 
  onPremiumModalOpen 
}) {
  const [input, setInput] = useState("");
  const [chatHistory, setChatHistory] = useState([
    {
      type: "ai",
      content:
        "Hi! I'm Q, your AI sports assistant. I can help you with training plans, cycling, running, swimming, and performance optimization. Ask me anything about your fitness journey!",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const sendMessage = async () => {
    if (!input.trim()) return;

    // Check for premium access before sending message
    if (!isPremium) {
      onPremiumModalOpen("chat");
      return;
    }

    try {
      setLoading(true);
      // Add user message to chat history
      setChatHistory((prev) => [...prev, { type: "user", content: input }]);
      const response = await sendChatMessage({ input, token });
      setChatHistory((prev) => [
        ...prev,
        { type: "ai", content: response.response },
      ]);
      setInput("");
    } catch (error) {
      console.error("Error sending message:", error);

      // Use helper function for standardized premium error handling
      const errorHandled = handlePremiumError(
        error,
        onPremiumModalOpen,
        navigate,
        setChatHistory
      );
      if (!errorHandled) {
        // Handle all other errors with user-friendly messages
        const userMessage =
          error.userMessage ||
          error.message ||
          "Failed to send message. Please try again.";
        setChatHistory((prev) => [
          ...prev,
          { type: "error", content: userMessage },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      if (!isPremium) {
        onPremiumModalOpen("chat");
      } else {
        sendMessage();
      }
    }
  };

  return (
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
              message.type === "user"
                ? "bg-purple-50 ml-8"
                : message.type === "error"
                ? "bg-red-50 text-red-800"
                : "bg-gray-50 mr-8"
            }`}
          >
            <strong className="block mb-2 text-purple-600">
              {message.type === "user"
                ? "You"
                : message.type === "error"
                ? "Error"
                : "Q"}
              :
            </strong>
            <p className="whitespace-pre-wrap">
              {typeof message.content === "object"
                ? message.content.output_text ||
                  JSON.stringify(message.content, null, 2)
                : message.content}
            </p>
          </div>
        ))}
        <div className="h-4"></div>
      </div>

      <div className="mt-4 flex gap-4 relative bg-white border-t pt-4">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1"
          placeholder="Ask about your training plan..."
          onKeyPress={handleKeyPress}
        />
        <div className="relative">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={() =>
                    isPremium
                      ? sendMessage()
                      : onPremiumModalOpen("chat")
                  }
                  disabled={loading || (isPremium && !input.trim())}
                  className={`bg-purple-600 hover:bg-purple-700 ${
                    loading ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                >
                  {loading ? (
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
                      Sending...
                    </>
                  ) : (
                    "Ask"
                  )}
                </Button>
              </TooltipTrigger>
              {!isPremium && (
                <TooltipContent side="top" align="center">
                  Premium feature - Click to upgrade!
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
} 