/**
 * @typedef {Object} Achievement
 * @property {string} name - The name of the achievement
 * @property {string} type - The type of achievement
 * @property {string} icon - The icon identifier for the achievement
 * @property {Date} achievedAt - When the achievement was earned
 * @property {string} user - The user ID who earned the achievement
 */

/**
 * Fetches all achievements for the current user
 * @returns {Promise<{success: boolean, data: Achievement[]}>}
 */
export const getAchievements = async () => {
  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_BASE_URL}/api/achievements`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw data;
  }

  return data;
};

/**
 * Checks for achievements
 * @returns {Promise<{success: boolean, data: Achievement[]}>}
 */
export const checkForAchievements = async () => {
  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_BASE_URL}/api/achievements`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw data;
  }

  return data;
};
