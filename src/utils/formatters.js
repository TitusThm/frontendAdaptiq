/**
 * Formatting utilities for backend enum values
 * Converts SNAKE_CASE backend values to user-friendly display text
 */

/**
 * Goal type display names
 */
const GOAL_TYPE_DISPLAY = {
  'GENERAL_FITNESS': 'General Fitness',
  'WEIGHT_LOSS': 'Weight Loss',
  'MUSCLE_GAIN': 'Muscle Gain', 
  'MARATHON_TRAINING': 'Marathon Training',
  'TRIATHLON_TRAINING': 'Triathlon Training',
  'CYCLING_PERFORMANCE': 'Cycling Performance',
  'SWIMMING_TECHNIQUE': 'Swimming Technique',
  'ENDURANCE_BUILDING': 'Endurance Building',
  'STRENGTH_TRAINING': 'Strength Training'
};

/**
 * Training session type display names
 */
const SESSION_TYPE_DISPLAY = {
  'RUNNING': 'Running',
  'CYCLING': 'Cycling', 
  'SWIMMING': 'Swimming',
  'MULTI_SPORT': 'Multi Sport',
  'STRENGTH': 'Strength Training',
  'CARDIO': 'Cardio',
  'FLEXIBILITY': 'Flexibility',
  'RECOVERY': 'Recovery',
  'CROSS_TRAINING': 'Cross Training'
};

/**
 * Training intensity display names
 */
const INTENSITY_DISPLAY = {
  'LOW': 'Low',
  'MODERATE': 'Moderate', 
  'HIGH': 'High',
  'VERY_HIGH': 'Very High',
  'RECOVERY': 'Recovery',
  'EASY': 'Easy',
  'MEDIUM': 'Medium',
  'HARD': 'Hard'
};

/**
 * Fitness status display names
 */
const FITNESS_STATUS_DISPLAY = {
  'BEGINNER': 'Beginner',
  'INTERMEDIATE': 'Intermediate',
  'ADVANCED': 'Advanced',
  'PROFESSIONAL': 'Professional'
};

/**
 * Format goal type for display
 * @param {string} goalType - Backend goal type (e.g., 'GENERAL_FITNESS')
 * @returns {string} - Formatted display name (e.g., 'General Fitness')
 */
export const formatGoalType = (goalType) => {
  if (!goalType) return '';
  return GOAL_TYPE_DISPLAY[goalType] || formatEnumFallback(goalType);
};

/**
 * Format training session type for display
 * @param {string} sessionType - Backend session type (e.g., 'MULTI_SPORT')
 * @returns {string} - Formatted display name (e.g., 'Multi Sport')
 */
export const formatSessionType = (sessionType) => {
  if (!sessionType) return '';
  return SESSION_TYPE_DISPLAY[sessionType] || formatEnumFallback(sessionType);
};

/**
 * Format training intensity for display
 * @param {string} intensity - Backend intensity (e.g., 'VERY_HIGH')
 * @returns {string} - Formatted display name (e.g., 'Very High')
 */
export const formatIntensity = (intensity) => {
  if (!intensity) return '';
  return INTENSITY_DISPLAY[intensity] || formatEnumFallback(intensity);
};

/**
 * Format fitness status for display
 * @param {string} status - Backend fitness status (e.g., 'INTERMEDIATE')
 * @returns {string} - Formatted display name (e.g., 'Intermediate')
 */
export const formatFitnessStatus = (status) => {
  if (!status) return '';
  return FITNESS_STATUS_DISPLAY[status] || formatEnumFallback(status);
};

/**
 * Fallback formatter for any SNAKE_CASE enum value
 * Converts 'SNAKE_CASE' to 'Snake Case'
 * @param {string} enumValue - Any SNAKE_CASE string
 * @returns {string} - Formatted display name
 */
export const formatEnumFallback = (enumValue) => {
  if (!enumValue || typeof enumValue !== 'string') return '';
  
  return enumValue
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

/**
 * Generic formatter that auto-detects type and formats accordingly
 * @param {string} value - The enum value to format
 * @param {string} type - Optional type hint ('goal', 'session', 'intensity', 'fitness')
 * @returns {string} - Formatted display name
 */
export const formatEnum = (value, type = null) => {
  if (!value) return '';

  switch (type) {
    case 'goal':
      return formatGoalType(value);
    case 'session':
      return formatSessionType(value);
    case 'intensity':
      return formatIntensity(value);
    case 'fitness':
      return formatFitnessStatus(value);
    default:
      // Try to match in all categories, fallback to generic formatting
      return formatGoalType(value) !== formatEnumFallback(value) ? formatGoalType(value) :
             formatSessionType(value) !== formatEnumFallback(value) ? formatSessionType(value) :
             formatIntensity(value) !== formatEnumFallback(value) ? formatIntensity(value) :
             formatFitnessStatus(value) !== formatEnumFallback(value) ? formatFitnessStatus(value) :
             formatEnumFallback(value);
  }
}; 