import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { getUser } from "@/api/user/user";
import User from "./User";
import { useNavigate, useLocation } from "react-router-dom";

export default function MainHeader() {
  const { logout, user: authUser } = useAuth();
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Progress", path: "/progress" },
    { name: "Calendar", path: "/calender" },
    { name: "Go Premium", path: "/premium" }
  ];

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
              } font-medium transition-colors`}
            >
              {item.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        <Button onClick={logout}>Logout</Button>
        {userData && <User user={userData} />}
      </div>
    </header>
  );
}
