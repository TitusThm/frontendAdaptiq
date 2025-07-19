import { checkForAchievements } from "@/api/achievement/achievements";
const API_URL = import.meta.env.VITE_BACKEND_BASE_URL;

/**
 * Creates a new activity and checks for achievements
 * @param {Object} activityData - Activity data (type, duration, distance, etc.)
 * @returns {Object} Created activity and any unlocked achievements
 */
export const createActivity = async (activityData) => {
  const token = localStorage.getItem("authToken");
  if (!token) {
    throw new Error("No authentication token found");
  }

  // Mark as manually entered and set timestamp
  const enrichedActivityData = {
    ...activityData,
    dataSource: "MANUALLY",
    lastUpdate: new Date().toISOString(),
  };

  const response = await fetch(`${API_URL}/api/activities`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(enrichedActivityData),
  });

  const data = await response.json();

  // Check for new achievements after creating activity
  const achievements = await checkForAchievements();

  if (!response.ok) {
    throw {
      message: data.message || "Failed to create activity",
      code: data.code || "ACTIVITY_CREATION_ERROR",
    };
  }

  return { activity: data, achievements: achievements.data };
};

/**
 * Fetches all activities for the current user
 * @returns {Array} List of user activities
 */
export const getUserActivities = async () => {
  const token = localStorage.getItem("authToken");
  if (!token) {
    throw new Error("No authentication token found");
  }

  const response = await fetch(`${API_URL}/api/activities`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw {
      message: data.message || "Failed to fetch activities",
      code: data.code || "ACTIVITY_FETCH_ERROR",
    };
  }

  return data;
};

/**
 * Deletes an activity by ID
 * @param {string} activityId - ID of the activity to delete
 * @returns {boolean} Success status
 */
export const deleteActivity = async (activityId) => {
  const token = localStorage.getItem("authToken");
  if (!token) {
    throw new Error("No authentication token found");
  }

  const response = await fetch(`${API_URL}/api/activities/${activityId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const data = await response.json();
    throw {
      message: data.message || "Failed to delete activity",
      code: data.code || "ACTIVITY_DELETE_ERROR",
    };
  }

  return true;
};

/**
 * Updates an existing activity
 * @param {string} activityId - ID of the activity to update
 * @param {Object} activityData - Updated activity data
 * @returns {Object} Updated activity data
 */
export const updateActivity = async (activityId, activityData) => {
  const token = localStorage.getItem("authToken");
  if (!token) {
    throw new Error("No authentication token found");
  }

  // Mark as manually updated and set timestamp
  const enrichedActivityData = {
    ...activityData,
    dataSource: "MANUALLY",
    lastUpdate: new Date().toISOString(),
  };

  const response = await fetch(`${API_URL}/api/activities/${activityId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(enrichedActivityData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw {
      message: data.message || "Failed to update activity",
      code: data.code || "ACTIVITY_UPDATE_ERROR",
    };
  }

  return data;
};

export const disconnectStrava = async () => {
  const token = localStorage.getItem("authToken");
  if (!token) {
    throw new Error("No authentication token found");
  }

  const response = await fetch(`${API_URL}/strava/disconnect`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to disconnect Strava");
  }

  return response.json();
};
