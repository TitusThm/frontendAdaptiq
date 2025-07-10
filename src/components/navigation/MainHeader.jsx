import { useState, useEffect } from "react";
import User from "./User";
import NotificationDropdown from "./NotificationDropdown";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getUser } from "@/api/user/user";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function MainHeader() {
  const { user: authUser } = useAuth();
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const baseNavItems = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Calendar", path: "/calender" },
    { name: "Analytics", path: "/analytics" }
  ];

  // Only show "Go Premium" for non-premium users
  const navItems = userData?.subscription?.type !== 'PREMIUM' 
    ? [...baseNavItems, { name: "Go Premium", path: "/premium" }]
    : baseNavItems;

  useEffect(() => {
    const fetchUserData = async () => {
      console.log(
        "MainHeader: Attempting to fetch user data, authUser:",
        authUser
      );
      try {
        const data = await getUser();
        console.log("MainHeader: Successfully fetched user data:", data);
        setUserData(data);
      } catch (error) {
        console.error("MainHeader: Failed to fetch user data:", error);
        // If the error is auth-related, we might want to clear authUser
        if (
          error.message.includes("No authentication token") ||
          error.message.includes("401")
        ) {
          console.warn("MainHeader: Auth token issue detected");
        }
      }
    };

    if (authUser) {
      fetchUserData();
    } else {
      console.log("MainHeader: No authUser, clearing userData");
      setUserData(null);
    }
  }, [authUser]);

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <header className="flex justify-between items-center px-8 py-6 bg-white shadow-md">
      {/* Left Side */}
      <div className="flex items-center space-x-10">
        <div
          className="text-3xl font-bold cursor-pointer"
          onClick={() => handleNavigation("/dashboard")}
        >
          ADAPTI<span className="text-purple-600">Q</span>
        </div>
        <nav className="flex space-x-8 text-base">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => handleNavigation(item.path)}
              className={`${
                location.pathname === item.path
                  ? "text-purple-600 underline"
                  : "text-gray-600 hover:text-gray-800"
              } font-medium transition-colors cursor-pointer`}
            >
              {item.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        {userData ? (
          <>
            <NotificationDropdown />
            <User user={userData} />
          </>
        ) : (
          <Skeleton className="w-10 h-10" />
        )}
      </div>
    </header>
  );
}