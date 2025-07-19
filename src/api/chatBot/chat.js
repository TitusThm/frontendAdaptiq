export async function sendChatMessage({ input, token }) {
  try {
    const response = await fetch("http://localhost:3000/api/chat/generate", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ message: input }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      // Handle premium requirement specifically
      if (response.status === 403 && errorData.code === "PREMIUM_REQUIRED") {
        const premiumError = new Error("PREMIUM_REQUIRED");
        premiumError.userMessage =
          errorData.userMessage ||
          "This feature requires a Premium subscription.";
        throw premiumError;
      }

      // Handle authentication errors
      if (response.status === 401) {
        const authError = new Error("AUTHENTICATION_REQUIRED");
        authError.userMessage =
          "Your session has expired. Please log in again.";
        throw authError;
      }

      // Handle other server errors
      const serverError = new Error(
        errorData.message || "Server error occurred"
      );
      serverError.userMessage = errorData.userMessage || errorData.message;
      serverError.code = errorData.code;
      throw serverError;
    }

    return response.json();
  } catch (error) {
    console.error("Chat service error:", error.message);

    // If it's already a custom error we created, re-throw it
    if (error.code || error.userMessage) {
      throw error;
    }

    // Handle network/connection errors
    if (error.name === "TypeError" && error.message.includes("fetch")) {
      const networkError = new Error("NETWORK_ERROR");
      networkError.userMessage =
        "No response received from server. Please check if the backend is running.";
      throw networkError;
    }

    // Handle other errors
    const genericError = new Error("CHAT_ERROR");
    genericError.userMessage = "Failed to send message. Please try again.";
    throw genericError;
  }
}
