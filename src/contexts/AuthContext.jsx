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
  const [loading, setLoading] = useState(true); // Track initial load
  const navigate = useNavigate();

  // Check for existing authentication on component mount
  useEffect(() => {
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
      }
    }
    setLoading(false);
  }, []);

  /**
   * Login function
   * Stores the JWT token, decodes it, and updates user state
   * Redirects to questionnaire page after successful login
   *
   * @param {string} token - JWT token received from authentication
   * @param {string} redirect - PATH to redirect to
   */
  const login = (token, redirect) => {
    localStorage.setItem("authToken", token);
    setToken(token);
    const decodedToken = jwtDecode(token);
    setUser(decodedToken);
    console.log("REDIRECT", redirect);
    navigate(redirect); // Redirect to page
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

  // Provide authentication context to children components
  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom hook to use authentication context
 * Provides easy access to auth state and methods
 *
 * @returns {Object} Authentication context containing user, token, login, and logout
 */
export const useAuth = () => {
  return React.useContext(AuthContext);
};
