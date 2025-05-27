import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

/**
 * PrivateRoute is a wrapper component that checks for user authentication.
 * If authenticated, renders the given component.
 * Otherwise, redirects to the login page.
 */
const PrivateRoute = ({ children }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default PrivateRoute;
