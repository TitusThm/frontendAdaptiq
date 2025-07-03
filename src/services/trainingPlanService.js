import axios from "axios";

export async function generateAndStoreTrainingPlan(user, token) {
  // Fetch user's questionnaire answers
  const answersResponse = await axios.get('http://localhost:3000/api/answers/user', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    withCredentials: true
  });

  const answers = Array.isArray(answersResponse.data.data) ? answersResponse.data.data : [];
  const getAnswerValue = (questionKey, defaultValue = '') => {
    const answer = answers.find(a => a.question === questionKey);
    if (!answer) return defaultValue;
    if (questionKey === 'sportsToImprove') {
      try { return JSON.parse(answer.answer); } catch { return defaultValue; }
    }
    if (questionKey === 'eventDate' && answer.answer) {
      try {
        const date = new Date(answer.answer);
        date.setFullYear(2025);
        return date.toISOString().split('T')[0]; // Use just the date part
      } catch { return defaultValue; }
    }
    return answer.answer;
  };

  const userAnswers = {
    fitnessStatus: getAnswerValue('fitnessStatus', 'beginner'),
    workoutFrequency: getAnswerValue('workoutFrequency', '3-4'),
    specialEvent: getAnswerValue('specialEvent', 'none'),
    eventDate: getAnswerValue('eventDate', ''),
    targetTime: getAnswerValue('targetTime', ''),
    sportsToImprove: getAnswerValue('sportsToImprove', []),
    healthIssues: getAnswerValue('healthIssues', 'none')
  };

  // Map frontend field names to backend expected parameter names
  const requestData = {
    fitnessstatus: userAnswers.fitnessStatus,
    workoutfrequency: userAnswers.workoutFrequency,
    specialevent: userAnswers.specialEvent,
    eventdate: userAnswers.eventDate,
    sportstoimprove: JSON.stringify(userAnswers.sportsToImprove),
    healthissues: userAnswers.healthIssues,
    targettime: userAnswers.targetTime,
    today: new Date().toISOString().split('T')[0] // Use just the date part
  };

  // Generate and store the training plan using the backend endpoint
  const response = await axios.post(
    'http://localhost:3000/api/training-plans/generate',
    requestData,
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
  console.log('Generating training plan...');
  console.log(fitnessstatus, workoutfrequency, specialevent, eventdate, sportstoimprove, healthissues, targettime, today);
  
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
  console.log(response.data);
  return response.data;
} 