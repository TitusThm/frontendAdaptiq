import { useState } from "react";
import User from "./User";
import { useNavigate } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";

export default function MainHeader() {
  const { user: userData } = useUser();
  const [activeTab, setActiveTab] = useState("Dashboard");
  const navigate = useNavigate();
  const navItems = ["Dashboard", "Progress", "Calendar", "Go Premium"];

  const handleClick = (item) => {
    setActiveTab(item);
    navigate(`/${item.toLowerCase()}`);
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
              onClick={() => handleClick(item)}
              className={`${
                activeTab === item
                  ? "text-purple-600 underline"
                  : "text-gray-600 hover:text-gray-800"
              } font-medium transition-colors cursor-pointer`}
            >
              {item}
            </button>
          ))}
        </nav>
      </div>

      {/* Right Side */}
      {userData && <User user={userData} />}
    </header>
  );
}
