import axios from "axios";

export async function sendChatMessage({ input, token }) {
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
} 