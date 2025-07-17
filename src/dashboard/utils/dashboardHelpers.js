/**
 * Calculate workout streak (consecutive completed sessions without missing any)
 * 
 * Streak Logic:
 * 1. Only count consecutive completed sessions from past days
 * 2. Add today's completed sessions to the streak count
 * 3. Don't let today's incomplete sessions break an existing streak
 * 4. Only sessions from previous days can break a streak if missed
 */
export const calculateWorkoutStreak = (trainingSessions) => {
  if (!trainingSessions || trainingSessions.length === 0) {
    return { streak: 0, message: 'No training sessions scheduled yet' };
  }
  
  // Sort sessions by scheduled date (most recent first)
  const sortedSessions = [...trainingSessions]
    .filter(session => session.scheduledDate) // Only sessions with dates
    .sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate));
  
  let streak = 0;
  let message = '';
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset time for date comparison
  
  // Separate today's sessions from past sessions to handle them differently
  // Past sessions: Can break streak if missed, always count if completed
  // Today's sessions: Completed ones count toward streak, incomplete ones don't break it
  const pastSessions = sortedSessions.filter(session => {
    const sessionDate = new Date(session.scheduledDate);
    sessionDate.setHours(0, 0, 0, 0);
    return sessionDate < today;
  });
  
  const todaySessions = sortedSessions.filter(session => {
    const sessionDate = new Date(session.scheduledDate);
    sessionDate.setHours(0, 0, 0, 0);
    return sessionDate.getTime() === today.getTime();
  });
  
  if (pastSessions.length === 0 && todaySessions.length === 0) {
    return { streak: 0, message: 'Your training plan starts soon!' };
  }
  
  // Calculate base streak from past sessions only
  // This ensures today's incomplete sessions don't break an existing streak
  let missedWorkoutInfo = null;
  for (const session of pastSessions) {
    const sessionDate = new Date(session.scheduledDate);
    sessionDate.setHours(0, 0, 0, 0);
    
    if (session.completed) {
      streak++;
    } else {
      // Found a missed session - this breaks the streak
      // Store info about the most recent missed session for user feedback
      if (!missedWorkoutInfo) {
        const dayName = sessionDate.toLocaleDateString('en-US', { weekday: 'long' });
        const dateString = sessionDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        missedWorkoutInfo = `You missed a workout on ${dayName}, ${dateString}`;
      }
      break; // Stop counting - streak is broken
    }
  }
  
  // Add today's completed sessions to the streak
  // This allows users to see their streak grow in real-time as they complete today's workouts
  const todayCompletedSessions = todaySessions.filter(session => session.completed);
  streak += todayCompletedSessions.length;
  
  // Check if there's a session scheduled for today that's not completed
  const todayIncompleteSession = todaySessions.find(session => !session.completed);

  // Generate appropriate message based on current streak status and today's sessions
  if (streak > 0) {
    // User has an active streak, show motivating messages
    if (todayIncompleteSession) {
      // There's still a workout left today - encourage them to maintain streak
      message = 'Complete your workout today to keep the streak going!';
    } else if (streak === 1) {
      message = 'Great start! Keep it going!';
    } else if (streak < 5) {
      message = 'Building momentum!';
    } else if (streak < 10) {
      message = 'You\'re on fire!';
    } else {
      message = 'Incredible consistency!';
    }
  } else if (streak === 0) {
    // No current streak - determine why and provide appropriate guidance
    if (todayIncompleteSession) {
      message = 'Complete today\'s workout to start your streak!';
    } else if (missedWorkoutInfo) {
      // They missed a recent workout - show which one
      message = missedWorkoutInfo;
    } else {
      message = 'Complete your first workout to start your streak!';
    }
  }
  
  return { streak, message };
};

/**
 * Get start and end of current week (Monday to Sunday)
 */
export const getWeekRange = () => {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = (day === 0 ? -6 : 1) - day; // Sunday is 0
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() + diffToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return { start: monday, end: sunday };
};

/**
 * Format pace from m/s to min/km
 */
export const formatPace = (speedMps) => {
  if (!speedMps) return '—';
  const pacePerKm = (1000 / speedMps) / 60;
  const minutes = Math.floor(pacePerKm);
  const seconds = Math.round((pacePerKm - minutes) * 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}/km`;
};

/**
 * Format duration from seconds or minutes
 */
export const formatDuration = (secondsOrMinutes) => {
  if (secondsOrMinutes == null) return '—';
  // If less than 1000, assume minutes; if more, assume seconds
  if (secondsOrMinutes > 1000) {
    const minutes = Math.floor(secondsOrMinutes / 60);
    const remainingSeconds = secondsOrMinutes % 60;
    return `${minutes}min ${remainingSeconds}s`;
  }
  return `${secondsOrMinutes} min`;
};

/**
 * Format pace based on activity type
 */
export const formatPlannedPace = (type, duration, distance) => {
  if (!duration || !distance) return '—';
  if (type === 'RUNNING') {
    // min/km as M:SS
    const total = duration / distance;
    const min = Math.floor(total);
    const sec = Math.round((total - min) * 60);
    return `${min}:${sec.toString().padStart(2, '0')} min/km`;
  } else if (type === 'CYCLING') {
    // km/h
    return `${((distance / duration) * 60).toFixed(2)} km/h`;
  } else if (type === 'SWIMMING') {
    // min/100m as M:SS
    const total = duration / (distance * 10);
    const min = Math.floor(total);
    const sec = Math.round((total - min) * 60);
    return `${min}:${sec.toString().padStart(2, '0')} min/100m`;
  } else {
    return '—';
  }
};

/**
 * Format activity pace by type
 */
export const formatActivityPace = (activity) => {
  if (activity.type === 'RUNNING') {
    // min/km
    if (!activity.averageSpeed) return '—';
    const pace = 1000 / activity.averageSpeed / 60;
    const min = Math.floor(pace);
    const sec = Math.round((pace - min) * 60);
    return `${min}:${sec.toString().padStart(2, '0')} min/km`;
  } else if (activity.type === 'CYCLING') {
    // km/h
    return activity.averageSpeed ? (activity.averageSpeed * 3.6).toFixed(1) + ' km/h' : '—';
  } else if (activity.type === 'SWIMMING') {
    // min/100m
    if (!activity.distance || !activity.duration) return '—';
    const minPer100m = (activity.duration / 60) / (activity.distance / 100);
    const min = Math.floor(minPer100m);
    const sec = Math.round((minPer100m - min) * 60);
    return `${min}:${sec.toString().padStart(2, '0')} /100m`;
  }
  return '—';
}; 