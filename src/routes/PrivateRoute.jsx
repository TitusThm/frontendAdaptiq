// routes/PrivateRoute.jsx
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";

export default function PrivateRoute({ children }) {
  const { user, token, loading } = useAuth();

  if (loading) return null; // or a spinner

  // Allow access if either user or token is present
  if (user || token) {
    return children;
  }

  // Redirect to login if neither user nor token is present
  return <Navigate to="/login" replace />;
}
