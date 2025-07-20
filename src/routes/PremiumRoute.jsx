// Premium route wrapper - ensures user is authenticated and has premium access
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { isPremiumUser } from "../utils/premiumHelper";
import { useEffect, useState } from "react";
import { getUser } from "@/api/user/user";

export default function PremiumRoute({ children }) {
  const { user, token, loading, questionnaireLoading } = useAuth();
  const [userData, setUserData] = useState(null);
  const [userLoading, setUserLoading] = useState(true);

  // Fetch detailed user data to check premium status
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

  // Wait for all loading states to complete
  if (loading || questionnaireLoading || userLoading) {
    return null;
  }

  // Redirect to login if not authenticated
  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to premium page if not premium user
  if (!isPremiumUser(userData)) {
    return <Navigate to="/premium" replace />;
  }

  // Render protected content
  return children;
}
