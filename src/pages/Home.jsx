import { Button } from "../components/ui/button";
import macbookImage from "../assets/macbook.png";
import cyclingImage from "../assets/cycling.jpg";
import swimmingImage from "../assets/swimming.jpg";
import runningImage from "../assets/running.jpg";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-white text-black mt-10">
        <div className="container mx-auto px-6 py-12">
          {/* Text Content */}
          <div className="text-center max-w-4xl mx-auto mb-16">
            <div className="flex items-center justify-center text-4xl font-bold mb-6">
              <span>ADAPTI</span>
              <span className="text-purple-600">Q</span>
            </div>
            <h1 className="text-4xl font-bold mb-6">
              Reach your fitness goals with AI!
            </h1>
            <p className="text-gray-600 text-lg mb-8 max-w-2xl mx-auto">
              Personalized training plans based on your fitness data
            </p>
            <Button className="bg-gradient-to-r from-purple-400 to-sky-400 text-white font-semibold py-3 px-8 rounded-lg shadow-md hover:opacity-90 transition text-lg">
              REGISTER - AND START YOUR PLAN RIGHT AWAY
            </Button>
          </div>

          {/* Dashboard in MacBook */}
          <div className="relative max-w-5xl mx-auto">
            <div className="relative">
              <img
                src={macbookImage}
                alt="MacBook Frame"
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Skills Section */}
      <div className="bg-gray-50 py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold mb-2">
            Improve your skills - fast, easy and safe!
          </h2>
          <p className="mb-12 text-gray-600">
            Whether you're training for your first 10K, preparing for a
            marathon, or just trying to build a consistent fitness routine,
            ADAPTIQ helps you train more effectively by turning your fitness
            tracker data into adaptive, AI-powered training plans. Each plan
            evolves with your performance, fits around your schedule, and keeps
            you on track toward your goals, without burnout or guesswork.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Running */}
            <div className="relative group overflow-hidden rounded-xl shadow-lg">
              <img
                src={runningImage}
                alt="Running Training"
                className="w-full h-64 object-cover transform group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent">
                <div className="absolute bottom-6 left-6 text-white">
                  <h3 className="text-2xl font-bold mb-2">Running</h3>
                  <p className="text-sm opacity-90">
                    Personalized running plans for any distance
                  </p>
                </div>
              </div>
            </div>

            {/* Swimming */}
            <div className="relative group overflow-hidden rounded-xl shadow-lg">
              <img
                src={swimmingImage}
                alt="Swimming Training"
                className="w-full h-64 object-cover transform group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent">
                <div className="absolute bottom-6 left-6 text-white">
                  <h3 className="text-2xl font-bold mb-2">Swimming</h3>
                  <p className="text-sm opacity-90">
                    Master your technique in the water
                  </p>
                </div>
              </div>
            </div>

            {/* Cycling */}
            <div className="relative group overflow-hidden rounded-xl shadow-lg">
              <img
                src={cyclingImage}
                alt="Cycling Training"
                className="w-full h-64 object-cover transform group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent">
                <div className="absolute bottom-6 left-6 text-white">
                  <h3 className="text-2xl font-bold mb-2">Cycling</h3>
                  <p className="text-sm opacity-90">
                    Build endurance on two wheels
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Premium Features Section */}
      <div className="bg-white py-20">
        <div className="container mx-auto px-6">
          <h1 className="text-4xl font-bold text-center mb-4">
            Take your training to the next level - Go Premium
          </h1>

          <div className="text-center mb-16">
            <h3 className="text-xl font-semibold mb-4">
              Your first plan is on us.
            </h3>
            <p className="text-gray-600 max-w-4xl mx-auto">
              Get your first personalized training plan at no cost. Want your
              plan to evolve with your progress and sync with your calendar? Go
              Premium and unlock the full{" "}
              <span className="font-semibold">ADAPTIQ</span> experience.{" "}
              <span className="font-semibold">
                Explore our Premium features below.
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* AI Training Plan Card */}
            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-gradient-to-r from-purple-400 to-sky-400 p-3 rounded-lg">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold">
                  AI Training Plan Redesign
                </h3>
              </div>

              <p className="text-gray-600 mb-6">
                Get personalized plan adjustments based on your progress and
                preferences
              </p>

              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-gray-600">
                  <svg
                    className="w-5 h-5 text-purple-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                  Dynamic plan adaptation based on performance data
                </li>
                <li className="flex items-center gap-3 text-gray-600">
                  <svg
                    className="w-5 h-5 text-purple-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                    />
                  </svg>
                  Personalized intensity and volume adjustments
                </li>
                <li className="flex items-center gap-3 text-gray-600">
                  <svg
                    className="w-5 h-5 text-purple-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                    />
                  </svg>
                  AI-powered recommendations for optimal results
                </li>
              </ul>

              <div className="mt-6 p-4 bg-purple-50 rounded-lg">
                <p className="text-gray-600 italic">
                  "Your training evolves with you - AI ensures your plan stays
                  challenging and effective"
                </p>
              </div>
            </div>

            {/* Calendar Export Card */}
            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-gradient-to-r from-purple-400 to-sky-400 p-3 rounded-lg">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold">Calendar Export</h3>
              </div>

              <p className="text-gray-600 mb-6">
                Seamlessly integrate your training schedule with your personal
                calendar
              </p>

              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-gray-600">
                  <svg
                    className="w-5 h-5 text-purple-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                  Export to Google Calendar, Outlook, or Apple Calendar
                </li>
                <li className="flex items-center gap-3 text-gray-600">
                  <svg
                    className="w-5 h-5 text-purple-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                  Automatic sync with real-time updates
                </li>
                <li className="flex items-center gap-3 text-gray-600">
                  <svg
                    className="w-5 h-5 text-purple-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>
                  Never miss a workout with smart notifications
                </li>
              </ul>

              <div className="mt-6 p-4 bg-purple-50 rounded-lg">
                <p className="text-gray-600 italic">
                  "Keep your training on track by having all your workouts
                  visible in your daily schedule"
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-16">Key Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Feature 1 */}
          <div className="text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">AI-Powered Training</h3>
            <p className="text-gray-600">
              Smart training plans that adapt to your progress and goals.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Progress Tracking</h3>
            <p className="text-gray-600">
              Monitor your achievements and stay motivated with detailed
              analytics.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Personalized Plans</h3>
            <p className="text-gray-600">
              Custom workout routines tailored to your fitness level and goals.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gray-50">
        <div className="container mx-auto px-6 py-20 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Transform Your Training?
          </h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of athletes who have already improved their
            performance with AdaptiQ's AI-powered training plans. Starting at
            just 9.99€/month.
          </p>
          <Button className="bg-gradient-to-r from-purple-400 to-sky-400 text-white font-semibold py-2 px-6 shadow-md hover:opacity-90 transition">
            Get Premium Now
          </Button>
        </div>
      </div>
    </div>
  );
}
