/**
 * Premium Feature Helper Utilities
 * 
 * This module provides utilities for handling premium features across the frontend.
 * It should be used in conjunction with backend premium verification for complete security.
 */

/**
 * Check if a user has premium subscription status
 * @param {Object} user - User object with subscription data
 * @returns {boolean} - True if user has active premium subscription
 */
export const isPremiumUser = (user) => {
  if (!user?.subscription) {
    return false;
  }
  
  // Check if subscription type is premium
  if (user.subscription.type !== 'PREMIUM') {
    return false;
  }
  
  // If there's an end date, check if it's still valid
  if (user.subscription.endDate) {
    const endDate = new Date(user.subscription.endDate);
    const now = new Date();
    return now < endDate;
  }
  
  // No end date means active subscription
  return true;
};

/**
 * Get premium status with detailed information
 * @param {Object} user - User object with subscription data
 * @returns {Object} - Detailed premium status information
 */
export const getPremiumStatus = (user) => {
  const isPremium = isPremiumUser(user);
  
  return {
    isPremium,
    subscriptionType: user?.subscription?.type || 'FREE',
    isExpired: user?.subscription?.endDate ? new Date() >= new Date(user.subscription.endDate) : false,
    endDate: user?.subscription?.endDate,
    hasSubscription: !!user?.subscription
  };
};

/**
 * Standard premium error handling for API calls
 * @param {Error} error - Error object from API call
 * @param {Function} setShowPremiumModal - Function to show premium upgrade modal
 * @param {Function} navigate - React router navigate function
 * @param {Function} setChatHistory - Optional: Function to set chat history for chat-like interfaces
 * @param {Function} setPlanEndDate - Optional: Function to set plan end date from error response
 * @returns {boolean} - True if error was handled, false if it needs further processing
 */
export const handlePremiumError = (error, setShowPremiumModal, navigate, setChatHistory = null, setPlanEndDate = null) => {
  // Handle premium requirement from backend (check both message and code fields)
  if (error.message === 'PREMIUM_REQUIRED' || error.code === 'PREMIUM_REQUIRED') {
    // If backend provided plan end date, use it
    if (error.planEndDate && setPlanEndDate) {
      setPlanEndDate(new Date(error.planEndDate));
    }
    setShowPremiumModal(true);
    return true;
  }
  
  // Handle questionnaire update restriction specifically
  if (error.code === 'QUESTIONNAIRE_CHECK_ERROR') {
    if (setChatHistory) {
      setChatHistory(prev => [...prev, 
        { type: 'error', content: error.userMessage || 'Unable to verify questionnaire update permissions. Please try again.' }
      ]);
    }
    return true;
  }
  
  // Handle authentication errors
  if (error.message === 'AUTHENTICATION_REQUIRED' || error.code === 'USER_NOT_FOUND') {
    if (setChatHistory) {
      setChatHistory(prev => [...prev, 
        { type: 'error', content: error.userMessage || 'Your session has expired. Please log in again.' }
      ]);
    }
    navigate('/login');
    return true;
  }
  
  // Handle network errors
  if (error.message === 'NETWORK_ERROR') {
    if (setChatHistory) {
      setChatHistory(prev => [...prev, 
        { type: 'error', content: error.userMessage || 'Connection error. Please check if the backend is running.' }
      ]);
    }
    return true;
  }
  
  return false; // Error not handled, needs further processing
};

/**
 * Premium feature configuration
 * Use this to manage which features require premium access
 */
export const PREMIUM_FEATURES = {
  AI_CHAT: 'ai_chat',
  ADVANCED_ANALYTICS: 'advanced_analytics',
  UNLIMITED_TRAINING_PLANS: 'unlimited_training_plans',
  CALENDAR_EXPORT: 'calendar_export',
  CUSTOM_GOALS: 'custom_goals',
  PRIORITY_SUPPORT: 'priority_support'
};

/**
 * Check if a specific feature requires premium access
 * @param {string} feature - Feature key from PREMIUM_FEATURES
 * @param {Object} user - User object
 * @returns {Object} - { hasAccess: boolean, requiresUpgrade: boolean, message: string }
 */
export const checkFeatureAccess = (feature, user) => {
  const isPremium = isPremiumUser(user);
  
  // All features in PREMIUM_FEATURES require premium access
  const requiresPremium = Object.values(PREMIUM_FEATURES).includes(feature);
  
  if (!requiresPremium) {
    return {
      hasAccess: true,
      requiresUpgrade: false,
      message: 'Feature available to all users'
    };
  }
  
  if (isPremium) {
    return {
      hasAccess: true,
      requiresUpgrade: false,
      message: 'Premium feature unlocked'
    };
  }
  
  return {
    hasAccess: false,
    requiresUpgrade: true,
    message: 'This feature requires a Premium subscription'
  };
};

/**
 * Format subscription status for display
 * @param {Object} user - User object with subscription data
 * @returns {Object} - Formatted status for UI display
 */
export const formatSubscriptionStatus = (user) => {
  const status = getPremiumStatus(user);
  
  if (!status.hasSubscription) {
    return {
      badge: 'Free',
      badgeColor: 'bg-gray-100 text-gray-700',
      status: 'Free Plan',
      description: 'Upgrade to Premium for advanced features'
    };
  }
  
  if (status.isPremium) {
    return {
      badge: 'Premium',
      badgeColor: 'bg-purple-100 text-purple-700',
      status: 'Premium Active',
      description: status.endDate 
        ? `Active until ${new Date(status.endDate).toLocaleDateString()}`
        : 'Active subscription'
    };
  }
  
  if (status.isExpired) {
    return {
      badge: 'Expired',
      badgeColor: 'bg-red-100 text-red-700',
      status: 'Premium Expired',
      description: `Expired on ${new Date(status.endDate).toLocaleDateString()}`
    };
  }
  
  return {
    badge: 'Free',
    badgeColor: 'bg-gray-100 text-gray-700',
    status: 'Free Plan',
    description: 'Upgrade to Premium for advanced features'
  };
};

/**
 * Calculate the end date of training plans
 * @param {Array} plans - Array of training plan objects
 * @returns {Date|null} - Latest plan end date or null if no active plans
 */
export const getLatestPlanEndDate = (plans) => {
  if (!plans || plans.length === 0) {
    return null;
  }

  let latestEndDate = null;

  plans.forEach(plan => {
    if (!plan.trainingSessions || plan.trainingSessions.length === 0) {
      return;
    }

    // Find the latest session date (plan end date)
    const planEndDate = new Date(Math.max(...plan.trainingSessions.map(session => 
      new Date(session.scheduledDate).getTime()
    )));

    if (!latestEndDate || planEndDate > latestEndDate) {
      latestEndDate = planEndDate;
    }
  });

  return latestEndDate;
};

/**
 * Check if training plans are currently active
 * @param {Array} plans - Array of training plan objects
 * @returns {boolean} - True if any plan is still active
 */
export const hasActivePlans = (plans) => {
  if (!plans || plans.length === 0) {
    return false;
  }

  const now = new Date();
  now.setHours(23, 59, 59, 999); // Set to end of today for comparison

  return plans.some(plan => {
    if (!plan.trainingSessions || plan.trainingSessions.length === 0) {
      return false;
    }

    // Find the latest session date (plan end date)
    const planEndDate = new Date(Math.max(...plan.trainingSessions.map(session => 
      new Date(session.scheduledDate).getTime()
    )));

    // Plan is active if the last session is today or in the future
    return planEndDate >= now;
  });
}; 