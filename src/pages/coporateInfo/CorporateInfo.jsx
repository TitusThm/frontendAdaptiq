import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Heart, Zap, CheckCircle } from "lucide-react";

export default function CorporateInfo() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">
            About ADAPTI<span className="text-purple-600">Q</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Revolutionizing personal fitness through artificial intelligence and data-driven insights
          </p>
        </div>

        {/* Company Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-purple-600">Our Mission</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              At ADAPTIQ, we believe that everyone deserves access to personalized, world-class fitness guidance. 
              Our mission is to democratize elite-level training by leveraging artificial intelligence to create 
              customized workout plans that adapt to your unique goals, fitness level, and lifestyle.
            </p>
            <p className="text-gray-700 leading-relaxed">
              Founded in 2024, we combine cutting-edge AI technology with sports science expertise to deliver 
              training programs that evolve with you, ensuring optimal results while minimizing injury risk.
            </p>
          </CardContent>
        </Card>

        {/* What We Do */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-purple-600">What We Do</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-purple-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-3 text-purple-800">AI-Powered Training Plans</h3>
                <p className="text-gray-700">
                  Our advanced algorithms analyze your fitness data, goals, and preferences to create 
                  personalized training programs that adapt in real-time based on your progress.
                </p>
              </div>
              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-3 text-blue-800">Smart Analytics</h3>
                <p className="text-gray-700">
                  Track your progress with detailed insights, performance metrics, and predictive 
                  analytics that help you understand your fitness journey like never before.
                </p>
              </div>
              <div className="bg-green-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-3 text-green-800">Multi-Sport Support</h3>
                <p className="text-gray-700">
                  Whether you're training for a marathon, triathlon, cycling event, or general fitness, 
                  our platform supports all major sports and training disciplines.
                </p>
              </div>
              <div className="bg-orange-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-3 text-orange-800">Integration Ecosystem</h3>
                <p className="text-gray-700">
                  Seamlessly connect with popular fitness platforms like Strava, and sync with your 
                  calendar for a unified training experience.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Company Information */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-purple-600">Company Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold mb-3">Founded</h3>
                <p className="text-gray-700">2024</p>
                
                <h3 className="text-lg font-semibold mb-3 mt-6">Headquarters</h3>
                <p className="text-gray-700">
                  Munich, Germany<br />
                  Technical University of Munich Campus
                </p>
                
                <h3 className="text-lg font-semibold mb-3 mt-6">Industry</h3>
                <p className="text-gray-700">Health & Fitness Technology</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-3">Company Type</h3>
                <p className="text-gray-700">Technology Startup</p>
                
                <h3 className="text-lg font-semibold mb-3 mt-6">Specialties</h3>
                <ul className="text-gray-700 space-y-1">
                  <li>• Artificial Intelligence</li>
                  <li>• Sports Science</li>
                  <li>• Personalized Training</li>
                  <li>• Fitness Analytics</li>
                  <li>• Mobile Applications</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Our Values */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-purple-600">Our Values</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Innovation</h3>
                <p className="text-gray-600 text-sm">
                  Constantly pushing the boundaries of what's possible in fitness technology
                </p>
              </div>
              <div className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Accessibility</h3>
                <p className="text-gray-600 text-sm">
                  Making elite-level training accessible to everyone, regardless of experience
                </p>
              </div>
              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Results</h3>
                <p className="text-gray-600 text-sm">
                  Focused on delivering measurable improvements in health and performance
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact CTA */}
        <Card className="bg-purple-600 text-white">
          <CardContent className="text-center py-8">
            <h3 className="text-2xl font-bold mb-4">Ready to Transform Your Fitness?</h3>
            <p className="mb-6 text-purple-100">
              Join thousands of users who have already discovered the power of AI-driven training
            </p>
            <div className="space-x-4">
              <a 
                href="/signup" 
                className="inline-block bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                Get Started Today
              </a>
              <a 
                href="/contact" 
                className="inline-block border border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
              >
                Contact Us
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 