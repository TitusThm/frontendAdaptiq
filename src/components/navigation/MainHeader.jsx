import { FaUserCircle } from "react-icons/fa";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

export default function MainHeader() {
  const { logout } = useAuth();

  const [activeTab, setActiveTab] = useState("Dashboard");

  const navItems = ["Dashboard", "Progress", "Calendar", "Go Premium"];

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
              onClick={() => setActiveTab(item)}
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
      >
        <span className="text-lg">DORA</span>
        <FaUserCircle size={28} />
      </button>
    </header>
  );
}
