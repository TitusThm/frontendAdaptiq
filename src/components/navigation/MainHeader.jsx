import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { getUser } from "@/api/user/user";
import { useNavigate } from "react-router-dom";
import User from "./User";

export default function MainHeader() {
  const { logout, user: authUser } = useAuth();
  const [userData, setUserData] = useState(null);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const navigate = useNavigate();

  const navItems = ["Dashboard", "Progress", "Analytics", "Calendar", "Go Premium"];  

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const data = await getUser();
        setUserData(data);
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      }
    };

    if (authUser) {
      fetchUserData();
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
        <div className="text-3xl font-bold">
          ADAPTI<span className="text-purple-600">Q</span>
        </div>
        <nav className="flex space-x-8 text-base">
          {navItems.map((item) => (
            <button
              key={item}
              onClick={() => handleNavItemClick(item)}
              className={`${
                activeTab === item
                  ? "text-purple-600 underline"
                  : "text-gray-600 hover:text-gray-800"
              } font-medium transition-colors`}
            >
              {item}
            </button>
          ))}
        </nav>
      </div>

      {/* Right Side */}
      <Button onClick={logout}>Logout</Button>
      <button
        onClick={() => setActiveTab("Profile")}
        className={`flex items-center space-x-3 ${
          activeTab === "Profile"
            ? "text-purple-600"
            : "text-gray-600 hover:text-gray-800"
        } transition-colors`}
      ></button>
      {userData && <User user={userData} />}
    </header>
  );
}
