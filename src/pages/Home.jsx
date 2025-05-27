import { Button } from "../components/ui/button";
import dashboardImage from "../assets/dashboard-image.svg";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-white text-black">
        <div className="container mx-auto px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left column - Text content */}
            <div>
              <div className="flex items-center text-3xl font-bold">
                <span>ADAPTI</span>
                <span className="text-purple-600">Q</span>
              </div>
              <div className="flex items-center text-3xl font-bold mb-6">
                <span>Reach your fitness goals with AI!</span>
              </div>
              <div className="text-gray-600 mb-8">
                Personalized training plans based on your fitness data
              </div>
              <Button className="bg-gradient-to-r from-purple-400 to-sky-400 text-white font-semibold py-2 px-6 shadow-md hover:opacity-90 transition">
                REGISTER - AND START YOUR PLAN RIGHT AWAY
              </Button>
            </div>

            {/* Right column - Dashboard Image */}
            <div className="relative bg-white rounded-xl shadow-xl overflow-hidden">
              <img
                src={dashboardImage}
                alt="AdaptiQ Dashboard"
                className="w-full h-auto object-cover"
                style={{ maxHeight: '600px' }}
              />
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
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">AI-Powered Training</h3>
            <p className="text-gray-600">Smart training plans that adapt to your progress and goals.</p>
          </div>

          {/* Feature 2 */}
          <div className="text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Progress Tracking</h3>
            <p className="text-gray-600">Monitor your achievements and stay motivated with detailed analytics.</p>
          </div>

          {/* Feature 3 */}
          <div className="text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Personalized Plans</h3>
            <p className="text-gray-600">Custom workout routines tailored to your fitness level and goals.</p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gray-50">
        <div className="container mx-auto px-6 py-20 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Training?</h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of athletes who have already improved their performance with AdaptiQ's AI-powered training plans.
          </p>
          <Button className="bg-gradient-to-r from-purple-400 to-sky-400 text-white font-semibold py-2 px-6 shadow-md hover:opacity-90 transition">
            Start Your Journey Now
          </Button>
        </div>
      </div>
    </div>
  );
}
  