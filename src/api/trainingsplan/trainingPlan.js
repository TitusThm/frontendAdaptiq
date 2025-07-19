export async function getNextTrainingSession(token) {
  const response = await fetch(
    "http://localhost:3000/api/training-plans/next-session",
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export async function getTrainingPlans(token) {
  const response = await fetch("http://localhost:3000/api/training-plans/", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export async function exportTrainingPlanICS(token) {
  const response = await fetch(
    "http://localhost:3000/api/training-plans/export-ics",
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "text/calendar",
      },
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.blob();
}

export async function generateTrainingPlanWithAI({
  fitnessstatus,
  workoutfrequency,
  specialevent,
  eventdate,
  sportstoimprove,
  healthissues,
  targettime,
  today,
  token,
}) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(
    "http://localhost:3000/api/training-plans/generate",
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        fitnessstatus,
        workoutfrequency,
        specialevent,
        eventdate,
        sportstoimprove,
        healthissues,
        targettime,
        today,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export async function updateTrainingSession(token, sessionId, updateData) {
  const response = await fetch(
    `http://localhost:3000/api/training-sessions/${sessionId}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(updateData),
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export async function markSessionAsCompleted(token, sessionId) {
  const response = await fetch(
    `http://localhost:3000/api/training-sessions/${sessionId}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ completed: true }),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to update session");
  }

  return response.json();
}

// Update training plan (PUT /api/training-plans/)
export async function updateTrainingPlanDB(token, updates) {
  const response = await fetch("http://localhost:3000/api/training-plans/", {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}
