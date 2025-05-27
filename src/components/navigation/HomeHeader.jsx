import { Link } from 'react-router-dom';

export default function HomeHeader() {
  return (
    <header className="flex justify-between items-center px-8 py-6 bg-white shadow-md">
      {/* Left Side - Logo */}
      <Link to="/" className="text-3xl font-bold hover:opacity-80 transition-opacity">
        ADAPTI<span className="text-purple-600">Q</span>
      </Link>

      {/* Right Side - Navigation */}
      <div className="flex items-center space-x-6">
        <Link 
          to="/about"
          className="text-gray-600 hover:text-gray-800 font-medium transition-colors"
        >
          ABOUT US
        </Link>
        <Link
          to="/login"
          className="bg-purple-600 text-white px-6 py-2 rounded-full font-medium hover:bg-purple-700 transition-colors"
        >
          LOGIN
        </Link>
      </div>
    </header>
  );
} 