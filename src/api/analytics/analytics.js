const API_URL = import.meta.env.VITE_BACKEND_BASE_URL;

export async function getTrainingPlans() {
  const token = localStorage.getItem("authToken");
  
  const response = await fetch(`${API_URL}/api/training-plans/`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch training plans");
  }

  return response.json();
}

export async function getActivities() {
  const token = localStorage.getItem("authToken");
  
  const response = await fetch(`${API_URL}/api/activities/`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch activities");
  }

  return response.json();
}