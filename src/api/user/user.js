const API_URL = import.meta.env.VITE_BACKEND_BASE_URL;

export async function getUser() {
  console.log("HANDLE GET USER");
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new Error("No authentication token found");
  }

  const response = await fetch(`${API_URL}/user/me`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  let data;
  console.log("RESPONSE", response);

  try {
    data = await response.json();
  } catch (err) {
    throw new Error("Invalid JSON response from server", err);
  }

  if (!response.ok) {
    const error = new Error(data.message || "Get user failed");
    error.code = data.code;
    throw error;
  }

  return data; // Should contain user info
}
