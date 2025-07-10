import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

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
    const response = await axios.get(`${API_BASE_URL}/weekly-goals`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    return response.data.data;
  } catch (error) {
    console.error('Error fetching weekly goals:', error);
    throw {
      message: error.response?.data?.message || 'Failed to fetch weekly goals',
      code: error.response?.data?.code || 'WEEKLY_GOALS_FETCH_ERROR'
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
    const response = await axios.put(`${API_BASE_URL}/weekly-goals/session/${sessionId}`, 
      { completed }, 
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return response.data.data;
  } catch (error) {
    console.error('Error updating session completion:', error);
    throw {
      message: error.response?.data?.message || 'Failed to update session completion',
      code: error.response?.data?.code || 'SESSION_UPDATE_ERROR'
    };
  }
}; 