const API_BASE_URL = 'http://localhost:3000/api'; // Adjust this to match your backend URL
const MOCK_USER_ID = '12345'; // Temporary mock user ID until authentication is implemented

/**
 * Service for handling questionnaire-related API calls
 */
const questionnaireService = {
  /**
   * Submit all answers for a user's questionnaire
   * @param {Object} answers - Object containing all questionnaire answers
   * @returns {Promise} - API response
   */
  async submitAnswers(answers) {
    // Transform answers into the format expected by the backend
    const formattedAnswers = Object.entries(answers).map(([question, answer]) => ({
      userId: MOCK_USER_ID,
      question,
      answer: typeof answer === 'object' ? JSON.stringify(answer) : String(answer)
    }));

    try {
      const response = await fetch(`${API_BASE_URL}/answers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ answers: formattedAnswers }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit answers');
      }

      return await response.json();
    } catch (error) {
      console.error('Error submitting answers:', error);
      throw error;
    }
  },

  /**
   * Get all answers for a specific user
   * @returns {Promise} - API response with user's answers
   */
  async getUserAnswers() {
    try {
      const response = await fetch(`${API_BASE_URL}/answers/${MOCK_USER_ID}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch user answers');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching user answers:', error);
      throw error;
    }
  }
};

export default questionnaireService; 