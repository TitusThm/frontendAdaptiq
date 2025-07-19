// routes/PrivateRoute.jsx
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { isPremiumUser } from "../utils/premiumHelper";
import { useEffect, useState } from "react";
import { getUser } from "@/api/user/user";

export default function PremiumRoute({ children }) {
  const { user, token, loading, questionnaireLoading } = useAuth();
  const [userData, setUserData] = useState(null);
  const [userLoading, setUserLoading] = useState(true);

  useEffect(() => {
    async function fetchUserData() {
      try {
        const data = await getUser();
        setUserData(data);
      } catch (error) {
        console.error("Failed to fetch user data:", error);
        setUserData(null);
      } finally {
        setUserLoading(false);
      }
    }
    fetchUserData();
  }, []);

  if (loading || questionnaireLoading || userLoading) {
    // Optionally show a loading spinner
    return null;
  }

  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  if (!isPremiumUser(userData)) {
    return <Navigate to="/premium" replace />;
  }

  return children;
}
