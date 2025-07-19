// routes/PrivateRoute.jsx
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";

export default function PrivateRoute({ children }) {
  const { user, token, loading, questionnaireLoading } = useAuth();

  // Wait for both auth loading and questionnaire loading to complete
  if (loading || questionnaireLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Allow access if either user or token is present
  if (user || token) {
    return children;
  }

  // Redirect to login if neither user nor token is present
  return <Navigate to="/login" replace />;
}
