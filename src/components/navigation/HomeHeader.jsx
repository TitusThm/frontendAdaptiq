import { Link } from 'react-router-dom';
import { Button } from "../ui/button";

export default function HomeHeader() {
  return (
    <header className="flex justify-between items-center px-8 py-6 bg-white shadow-md">
      {/* Left Side - Logo */}
      <Link to="/" className="text-3xl font-bold hover:opacity-80 transition-opacity">
        ADAPTI<span className="text-purple-600">Q</span>
      </Link>

      {/* Right Side - Navigation */}
      <div className="flex items-center space-x-6">
        <Button variant="ghost" asChild>
          <Link to="/about">
            ABOUT US
          </Link>
        </Button>
        <Button asChild>
          <Link to="/login">
            LOGIN
          </Link>
        </Button>
      </div>
    </header>
  );
} 