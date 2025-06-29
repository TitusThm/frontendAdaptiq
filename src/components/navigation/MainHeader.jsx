import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { getUser } from "@/api/user/user";
import { useNavigate } from "react-router-dom";
import User from "./User";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getUser } from "@/api/user/user";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function MainHeader() {
  const { user: authUser } = useAuth();
  const [userData, setUserData] = useState(null);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const navigate = useNavigate();

  const navItems = ["Dashboard", "Progress", "Analytics", "Calendar", "Go Premium"];  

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

  const handleNavItemClick = (item) => {
    setActiveTab(item);
    if (item === "analytics") {
      navigate("/analytics");
    } else {
      navigate("/" + item.toLowerCase());
    }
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
              key={item}
              onClick={() => handleNavItemClick(item)}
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
          <User user={userData} />
        ) : (
          <Skeleton className="w-10 h-10" />
        )}
      </div>
    </header>
  );
}
