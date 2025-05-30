const API_URL = import.meta.env.VITE_BACKEND_BASE_URL;

export async function loginUser({ email, password }) {
  console.log("HANDLE LOGIN");
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  let data;
  console.log("RESPONSE", response);

  try {
    data = await response.json();
  } catch (err) {
    throw new Error("Invalid JSON response from server", err);
  }

  if (!response.ok) {
    const error = new Error(data.message || "Login failed");
    error.code = data.code;
    throw error;
  }

  return data; // Should contain token and user info
}

export async function registerUser({ email, password, firstName, lastName }) {
  console.log("HANDLE Password REGISTRATION");
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password,
      firstName,
      lastName,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    console.log(data);
    const error = new Error(
      data.error.message || "Registration with Password failed"
    );
    error.code = data.error.code;
    throw error;
  }

  return data; // Contains token and user info
}

export const handleGoogle = () => {
  window.location.href = `http://localhost:3000/auth/google`;
};

export const handleStrava = () => {
  window.location.href = `http://localhost:3000/auth/strava`;
};
