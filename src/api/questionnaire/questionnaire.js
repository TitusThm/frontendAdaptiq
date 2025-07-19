const API_BASE_URL = "http://localhost:3000/api";

/**
 * Format answer value based on its type for API submission
 *
 * @param {any} value - The answer value to format
 * @returns {string} - Formatted answer value ready for API submission
 */
const formatAnswerValue = (value) => {
  if (value === null || value === undefined) {
    return "none";
  }
  if (value instanceof Date) {
    const isoString = value.toISOString();
    return isoString;
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
};

/**
 * Check if the backend server is available
 * @returns {Promise<boolean>} - True if server is available, false otherwise
 */
const checkServerAvailability = async () => {
  try {
    const response = await fetch("http://localhost:3000/");
    return response.ok;
  } catch (error) {
    console.error("Error checking server availability:", error);
    return false;
  }
};

/**
 * Service for handling questionnaire-related API calls
 */
const questionnaireService = {
  /**
   * Submit all answers for a questionnaire
   *
   * @param {Object} answers - Object containing all questionnaire answers
   * @returns {Promise} - API response with submitted answers
   * @throws {Error} If server is unavailable or submission fails
   */
  async submitAnswers(answers) {
    try {
      // Check if server is available
      const isServerAvailable = await checkServerAvailability();
      if (!isServerAvailable) {
        throw new Error(
          "Backend server is not available. Please make sure it is running on http://localhost:3000"
        );
      }

      // Transform the answers object into an array of answer objects
      const formattedAnswers = Object.entries(answers)
        .filter(([value]) => value !== undefined)
        .map(([question, answer]) => ({
          question,
          answer: formatAnswerValue(answer),
        }));

      const response = await fetch(`${API_BASE_URL}/answers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ answers: formattedAnswers }),
        credentials: "include",
        mode: "cors",
      });

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ message: "Unknown error occurred" }));
        throw new Error(errorData.message || "Failed to submit answers");
      }

      return await response.json();
    } catch (error) {
      console.error("Error submitting answers:", error);
      if (error.message.includes("Backend server is not available")) {
        throw new Error(
          "Cannot connect to the server. Please make sure the backend is running."
        );
      }
      throw error;
    }
  },
};

export default questionnaireService;
