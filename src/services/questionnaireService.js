const API_BASE_URL = 'http://localhost:3000/api';
const MOCK_TRAINING_PLAN_ID = '64f8b52d5ab8c1b5c7bc0123'; // Using a proper MongoDB ObjectId format

/**
 * Service for handling questionnaire-related API calls
 */
const questionnaireService = {
  /**
   * Submit all answers for a training plan's questionnaire
   * @param {Object} answers - Object containing all questionnaire answers
   * @returns {Promise} - API response
   */
  async submitAnswers(answers) {
    // Transform answers into the format expected by the backend
    const formattedAnswers = Object.entries(answers)
      .filter(([_, value]) => value !== undefined && value !== null) // Remove any undefined or null values
      .map(([question, answer]) => ({
        question,
        answer: typeof answer === 'object' ? JSON.stringify(answer) : String(answer),
        trainingPlan: MOCK_TRAINING_PLAN_ID // Include trainingPlan in each answer
      }));

    console.log('Submitting answers:', formattedAnswers);

    try {
      const response = await fetch(`${API_BASE_URL}/answers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ answers: formattedAnswers }),
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'No error details available' }));
        console.error('Server error:', errorData);
        throw new Error(`Failed to submit answers: ${errorData.message || 'Unknown error'}`);
      }

      const result = await response.json();
      console.log('Submission successful:', result);
      return result;
    } catch (error) {
      console.error('Error submitting answers:', error);
      throw error;
    }
  },

  /**
   * Get all answers for a specific training plan
   * @returns {Promise} - API response with training plan's answers
   */
  async getTrainingPlanAnswers() {
    try {
      const response = await fetch(`${API_BASE_URL}/answers/${MOCK_TRAINING_PLAN_ID}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'No error details available' }));
        throw new Error(`Failed to fetch answers: ${errorData.message || 'Unknown error'}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching training plan answers:', error);
      throw error;
    }
  }
};

export default questionnaireService; 