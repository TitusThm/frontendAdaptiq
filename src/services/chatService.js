import axios from "axios";

export async function sendChatMessage({ input, token }) {
  try {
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
    return response.data;
  } catch (error) {
    console.error('Chat service error:', error.response?.data || error.message);
    
    // Handle premium requirement specifically
    if (error.response?.status === 403 && error.response?.data?.code === 'PREMIUM_REQUIRED') {
      const premiumError = new Error('PREMIUM_REQUIRED');
      premiumError.userMessage = error.response.data.userMessage || 'This feature requires a Premium subscription.';
      throw premiumError;
    }
    
    // Handle authentication errors
    if (error.response?.status === 401) {
      const authError = new Error('AUTHENTICATION_REQUIRED');
      authError.userMessage = 'Your session has expired. Please log in again.';
      throw authError;
    }
    
    // Handle other server errors
    if (error.response?.data) {
      const serverError = new Error(error.response.data.message || 'Server error occurred');
      serverError.userMessage = error.response.data.userMessage || error.response.data.message;
      serverError.code = error.response.data.code;
      throw serverError;
    }
    
    // Handle network/connection errors
    if (error.request) {
      const networkError = new Error('NETWORK_ERROR');
      networkError.userMessage = 'No response received from server. Please check if the backend is running.';
      throw networkError;
    }
    
    // Handle other errors
    const genericError = new Error('CHAT_ERROR');
    genericError.userMessage = 'Failed to send message. Please try again.';
    throw genericError;
  }
} 