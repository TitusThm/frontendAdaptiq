const API_BASE_URL = "http://localhost:3000/api";

/**
 * Service for managing weekly goals based on training sessions
 *
 * This service handles API calls for weekly goals calculated from training sessions.
 */

/**
 * Get user's weekly goals and progress based on training sessions
 *
 * @param {string} token - Authentication token
 * @returns {Promise<Object>} Weekly goals and progress data
 */
export const getUserWeeklyGoals = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/weekly-goals`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw {
        message: errorData.message || "Failed to fetch weekly goals",
        code: errorData.code || "WEEKLY_GOALS_FETCH_ERROR",
      };
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Error fetching weekly goals:", error);

    // If it's already a custom error we created, re-throw it
    if (error.code) {
      throw error;
    }

    // Handle network/connection errors
    if (error.name === "TypeError" && error.message.includes("fetch")) {
      throw {
        message:
          "No response received from server. Please check if the backend is running.",
        code: "NETWORK_ERROR",
      };
    }

    // Handle other errors
    throw {
      message: "Failed to fetch weekly goals",
      code: "WEEKLY_GOALS_FETCH_ERROR",
    };
  }
};

/**
 * Update training session completion status
 *
 * @param {string} sessionId - Training session ID
 * @param {boolean} completed - Completion status
 * @param {string} token - Authentication token
 * @returns {Promise<Object>} Updated session data
 */
export const updateSessionCompletion = async (sessionId, completed, token) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/weekly-goals/session/${sessionId}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ completed }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw {
        message: errorData.message || "Failed to update session completion",
        code: errorData.code || "SESSION_UPDATE_ERROR",
      };
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Error updating session completion:", error);

    // If it's already a custom error we created, re-throw it
    if (error.code) {
      throw error;
    }

    // Handle network/connection errors
    if (error.name === "TypeError" && error.message.includes("fetch")) {
      throw {
        message:
          "No response received from server. Please check if the backend is running.",
        code: "NETWORK_ERROR",
      };
    }

    // Handle other errors
    throw {
      message: "Failed to update session completion",
      code: "SESSION_UPDATE_ERROR",
    };
  }
};
