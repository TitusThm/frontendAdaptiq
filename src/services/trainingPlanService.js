import axios from "axios";

export async function getNextTrainingSession(token) {
  const response = await axios.get('http://localhost:3000/api/training-plans/next-session', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    withCredentials: true
  });
  return response.data;
}

export async function getTrainingPlans(token) {
  const response = await axios.get('http://localhost:3000/api/training-plans/', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    withCredentials: true
  });
  return response.data;
}

export async function exportTrainingPlanICS(token) {
  const response = await axios.get('http://localhost:3000/api/training-plans/export-ics', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'text/calendar'
    },
    responseType: 'blob',
    withCredentials: true
  });
  return response.data;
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
  token
}) {
  const response = await axios.post(
    'http://localhost:3000/api/training-plans/generate',
    {
      fitnessstatus,
      workoutfrequency,
      specialevent,
      eventdate,
      sportstoimprove,
      healthissues,
      targettime,
      today
    },
    token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined
  );
  return response.data;
}

export async function updateTrainingSession(token, sessionId, updateData) {
  const response = await axios.put(
    `http://localhost:3000/api/training-sessions/${sessionId}`,
    updateData,
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      withCredentials: true
    }
  );
  return response.data;
} 