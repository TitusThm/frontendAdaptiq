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
        return date.toISOString();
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

  const today = new Date().toISOString();

  const prompt = `As an AI fitness expert, create a personalized training plan based on the following user profile and questionnaire responses:

User Profile:
- Fitness Status: ${userAnswers.fitnessStatus}
- Training Frequency: ${userAnswers.workoutFrequency} times per week
- Special Event: ${userAnswers.specialEvent}
- Special Event Date: ${userAnswers.eventDate}
- Sports to Improve: ${JSON.stringify(userAnswers.sportsToImprove)}
- Health Issues: ${userAnswers.healthIssues}

Please generate a structured training plan that matches our database schema in the following JSON format:

{
  "trainingPlan": {
    "scheduledDate": string, // ISO date for the plan start (should be ${today})
    "description": string, // Should mention the target event if one exists
    "goal": {
      "type": string, // Must be one of: "DISTANCE", "SESSION", "DURATION"
      "targetValue": number,
      "startDate": string, // ISO date (should be ${today})
      "endDate": string, // ISO date (should match the special event date if exists, otherwise 4 weeks)
      "targetTime": number // optional, relevant for events like marathons
    },
    "trainingSessions": [
      {
        "type": string, // Must be one of: "RUNNING", "CYCLING", "SWIMMING"
        "duration": number, // in minutes (minimum 1)
        "distance": number, // in kilometers (minimum 0.1)
        "scheduledDate": string, // ISO date (should be in the trainingsplan session)
        "intensity": string, // Must be one of: "ZONE1", "ZONE2", "ZONE3", "ZONE4", "ZONE5"
        "description": string,
        "completed": boolean
      }
    ]
  }
}

Important Requirements:
1. For a ${userAnswers.fitnessStatus} athlete, the plan should be challenging but achievable
2. The plan must contain ${userAnswers.workoutFrequency} training sessions per week (with rare exceptions for taper weeks).
3. If special event is specified (${userAnswers.specialEvent}), focus the plan on that event
5. Use the current date as the plan start date (${today})
6. The plan must end on the triathlon event date: ${userAnswers.eventDate}
7. All training sessions must fall within the start and end dates
8. Space sessions evenly across the week based on the chosen frequency
9. Include warm-up and cool-down in every session's description
10. Progressive overload must be implemented across the plan
11. For rest days, add a ZONE1 recovery session with minimum duration (1 min) and distance (0.1 km)
12. Each session must contain all required fields and use only allowed enum values

Heart Rate Zone Guidelines:
- ZONE1: Very light intensity, 50-60% of max heart rate, for recovery and warm-up
- ZONE2: Light intensity, 60-70% of max heart rate, for endurance building
- ZONE3: Moderate intensity, 70-80% of max heart rate, for aerobic capacity
- ZONE4: Hard intensity, 80-90% of max heart rate, for anaerobic threshold
- ZONE5: Maximum intensity, 90-100% of max heart rate, for peak performance

Please generate the complete training plan from ${today} through the event date as one valid JSON object, ready to be stored in a database. Output only the JSON — no extra explanation or markdown formatting.`;

  // Get the training plan from ChatGPT
  const chatResponse = await axios.post(
    'http://localhost:3000/api/chat/generate',
    { message: prompt },
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      withCredentials: true
    }
  );

  // Parse and clean up the response as in your handleImport
  const responseText = chatResponse.data.response;
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found in the response');
  const cleanedJson = jsonMatch[0]
    .replace(/\/\/.*$/gm, '')
    .replace(/,\s*([}\]])/g, '$1')
    .replace(/\s+/g, ' ');
  const trainingPlanData = JSON.parse(cleanedJson);

  // Force scheduledDate to today
  trainingPlanData.trainingPlan.scheduledDate = today;
  if (trainingPlanData.trainingPlan.goal) {
    trainingPlanData.trainingPlan.goal.startDate = today;
    trainingPlanData.trainingPlan.goal.targetTime = userAnswers.targetTime;
  }

  // Store the plan in the database
  await axios.post(
    'http://localhost:3000/api/training-plans/import-from-json',
    trainingPlanData,
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      withCredentials: true
    }
  );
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