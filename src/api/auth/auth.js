const API_URL = import.meta.env.VITE_BACKEND_BASE_URL;

// function to call backend login function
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

// function to call backend registration function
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

// handle google login
export const handleGoogle = () => {
  window.location.href = `http://localhost:3000/auth/google`;
};

// handle strava login
export const handleStrava = () => {
  window.location.href = `http://localhost:3000/auth/strava`;
};

// handle forgot password
export const forgotPassword = async ({ email }) => {
  console.log("HANDLE Password FORGOT");

  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
    }),
  });
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || "Forgot PW failed");
    error.code = data.code;
    throw error;
  }

  return data;
};

// handle reset password
export const resetPassword = async ({ token, newPassword }) => {
  console.log("HANDLE Password RESET");
  console.log(token, newPassword);

  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ token, newPassword }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw data;
  }

  return data;
};

// handle change password
export const changePassword = async ({ token, newPassword }) => {
  const response = await fetch(`${API_URL}/auth/change-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      newPassword,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw data;
  }

  return data;
};

// handle validate current password for changing the password
export const validateCurrentPassword = async (email, currentPassword) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password: currentPassword,
      provider: "PASSWORD",
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw data;
  }

  return data;
};
