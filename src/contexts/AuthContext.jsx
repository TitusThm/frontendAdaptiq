import React, { createContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";

// Create a new context for managing authentication state
const AuthContext = createContext();

/**
 * AuthProvider Component
 * Provides authentication context to the entire application
 * Manages user state, token storage, and authentication methods
 *
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components that will have access to auth context
 */
export const AuthProvider = ({ children }) => {
  // State for storing user data and JWT token
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // Track initial auth load
  const [questionnaireLoading, setQuestionnaireLoading] = useState(false); // Track questionnaire completion check
  const navigate = useNavigate();

  /**
   * Check if user has completed questionnaire by checking for answers in database
   * @returns {Promise<boolean|null>} - Returns true if completed, false if not, null if error
   */
  const checkQuestionnaireCompletion = async (currentToken) => {
    try {
      setQuestionnaireLoading(true);

      const response = await fetch(
        "http://localhost:3000/api/answers/check-completion",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${currentToken}`,
            "Content-Type": "application/json",
          },
          credentials: "include",
          mode: "cors",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to check questionnaire completion");
      }

      const data = await response.json();
      return data.hasAnswers;
    } catch (error) {
      console.error("Error checking questionnaire completion:", error);
      // Return null to indicate we couldn't determine the status
      return null;
    } finally {
      setQuestionnaireLoading(false);
    }
  };

  /**
   * Logout function
   * Clears authentication data and redirects to home page
   */
  const logout = () => {
    localStorage.removeItem("authToken");
    setToken(null);
    setUser(null);
    navigate("/"); // Redirect to home page
  };

  // Check for existing authentication on component mount
  useEffect(() => {
    const init = async () => {
      const storedToken = localStorage.getItem("authToken");
      if (storedToken) {
        setToken(storedToken);
        const decodedToken = jwtDecode(storedToken);
        const isExpired = decodedToken.exp < Date.now() / 1000;

        if (isExpired) {
          // If token is expired, logout the user
          logout();
        } else {
          setUser(decodedToken);

          // Check actual questionnaire completion in database
          const hasAnswers = await checkQuestionnaireCompletion(storedToken);

          // Only make redirect decisions if we successfully got questionnaire status
          if (hasAnswers !== null) {
            const currentPath = window.location.pathname;

            if (!hasAnswers && currentPath !== "/questionnaire") {
              // User hasn't completed questionnaire and is not on questionnaire page
              navigate("/questionnaire");
            } else if (hasAnswers && currentPath === "/questionnaire") {
              // User has completed questionnaire but is on questionnaire page
              navigate("/dashboard");
            }
            // If hasAnswers is true and user is not on questionnaire page, don't redirect (they're probably on dashboard/other valid page)
            // If hasAnswers is false and user is on questionnaire page, don't redirect (they're in the right place)
          }
          // If hasAnswers is null (error occurred), don't redirect - let user stay where they are
        }
      }
      setLoading(false);
    };

    init();
  }, []);

  /**
   * Login function
   * Stores the JWT token, decodes it, and updates user state
   * Redirects to questionnaire for new users, dashboard for returning users
   *
   * @param {string} token - JWT token received from authentication
   */
  const login = async (token) => {
    localStorage.setItem("authToken", token);
    setToken(token);
    const decodedToken = jwtDecode(token);
    setUser(decodedToken);

    // Check actual questionnaire completion in database
    const hasAnswers = await checkQuestionnaireCompletion(token);

    // For login, we should redirect even if there's an error checking questionnaire
    // Default to questionnaire if unsure
    if (hasAnswers === true) {
      navigate("/dashboard");
    } else {
      // hasAnswers is false or null (error) - redirect to questionnaire
      navigate("/questionnaire");
    }
  };

  // Provide authentication context to children components
  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, loading, questionnaireLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom hook to use authentication context
 * Provides easy access to auth state and methods
 *
 * @returns {Object} Authentication context containing user, token, login, logout, loading, and questionnaireLoading
 */
export const useAuth = () => {
  return React.useContext(AuthContext);
};
