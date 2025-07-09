/**
 * Questionnaire Service Module
 * 
 * This service handles all questionnaire-related API communication between the frontend and backend.
 * It manages the submission and retrieval of user responses to the fitness questionnaire,
 * which is used to create personalized training plans.
 */

const API_BASE_URL = 'http://localhost:3000/api';
// TODO: Remove mock ID once training plan creation is implemented
const MOCK_TRAINING_PLAN_ID = '64f8b52d5ab8c1b5c7bc0123';

/**
 * Format answer value based on its type for API submission
 * 
 * Handles different types of answers:
 * - null/undefined -> 'none' (when no selection is made)
 * - Date objects -> ISO string (for event dates)
 * - Objects -> JSON string (for complex selections)
 * - Other types -> String conversion
 * 
 * @param {any} value - The answer value to format
 * @returns {string} - Formatted answer value ready for API submission
 */
const formatAnswerValue = (value) => {
  if (value === null || value === undefined) {
    return 'none';
  }
  if (value instanceof Date) {
    console.log('Formatting date:', value);
    const isoString = value.toISOString();
    console.log('ISO string:', isoString);
    return isoString;
  }
  if (typeof value === 'object') {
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
    const response = await fetch('http://localhost:3000/');
    return response.ok;
  } catch (error) {
    return false;
  }
};

/**
 * Service for handling questionnaire-related API calls
 * 
 * Manages the communication between the frontend questionnaire components
 * and the backend API endpoints for submitting and retrieving answers.
 */
const questionnaireService = {
  /**
   * Submit all answers for a questionnaire
   * 
   * Processes and submits the user's responses to all questionnaire questions.
   * Questions include:
   * - Fitness Status (beginner, intermediate, professional)
   * - Workout Frequency (1-2, 3-4, 5+ per week)
   * - Special Event (marathon, competition, none)
   * - Event Date (if special event selected)
   * - Sports to Improve (if no special event)
   * - Health Issues (text description or null)
   * - Strava Connection preference (boolean)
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
        throw new Error('Backend server is not available. Please make sure it is running on http://localhost:3000');
      }

      // Transform the answers object into an array of answer objects
      const formattedAnswers = Object.entries(answers)
        .filter(([_, value]) => value !== undefined)
        .map(([question, answer]) => ({
          question,
          answer: formatAnswerValue(answer),
          trainingPlan: MOCK_TRAINING_PLAN_ID // TODO: Replace with actual training plan ID
        }));

      console.log('Submitting answers:', formattedAnswers);

      const response = await fetch(`${API_BASE_URL}/answers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({ answers: formattedAnswers }),
        credentials: 'include',
        mode: 'cors'
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error occurred' }));
        throw new Error(errorData.message || 'Failed to submit answers');
      }

      return await response.json();
    } catch (error) {
      console.error('Error submitting answers:', error);
      if (error.message.includes('Backend server is not available')) {
        throw new Error('Cannot connect to the server. Please make sure the backend is running.');
      }
      throw error;
    }
  },

  /**
   * Get all answers for a specific training plan
   * 
   * Retrieves previously submitted answers for a training plan.
   * Used for:
   * - Reviewing user's responses
   * - Pre-filling questionnaire for editing
   * - Analyzing user preferences
   * 
   * @returns {Promise} - API response with training plan's answers
   * @throws {Error} If server is unavailable or fetch fails
   */
  async getAnswers() {
    try {
      const isServerAvailable = await checkServerAvailability();
      if (!isServerAvailable) {
        throw new Error('Backend server is not available. Please make sure it is running on http://localhost:3000');
      }

      const response = await fetch(`${API_BASE_URL}/answers?trainingPlanId=${MOCK_TRAINING_PLAN_ID}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        credentials: 'include',
        mode: 'cors'
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error occurred' }));
        throw new Error(errorData.message || 'Failed to fetch answers');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching answers:', error);
      if (error.message.includes('Backend server is not available')) {
        throw new Error('Cannot connect to the server. Please make sure the backend is running.');
      }
      throw error;
    }
  }
};

export default questionnaireService; 