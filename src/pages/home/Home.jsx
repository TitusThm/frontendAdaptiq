import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../components/ui/card";
import { useNavigate } from "react-router-dom";
import dashboardImage from "../../assets/dashboard-image.svg";
import macbookImage from "../../assets/macbook.png";
import cyclingImage from "../../assets/cycling.jpg";
import swimmingImage from "../../assets/swimming.jpg";
import runningImage from "../../assets/running.jpg";

export default function Home() {
  const navigate = useNavigate();

  const handleRegisterClick = () => {
    navigate('/signup');
  };

  return (
    <>
      {/* Header shadow transition */}
      <div className="h-2 bg-gradient-to-b from-[#7C3AED]/15 via-[#7C3AED]/5 to-transparent shadow-md"></div>
      
      {/* Hero Section */}
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden -mt-4">
        {/* Video Background */}
        <div className="absolute inset-0 w-full h-full">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          >
            <source src="/ADAPTIQ169.mp4" type="video/mp4" />
            {/* Add additional video format sources if needed */}
            <source src="/path-to-your-video.webm" type="video/webm" />
            Your browser does not support the video tag.
          </video>
        </div>
        
        {/* Dark overlay for better text readability */}
        <div className="absolute inset-0 bg-black/20"></div>
        
        {/* Content */}
        <div className="relative z-10 container mx-auto px-6">
          <div className="text-center max-w-4xl mx-auto">
            <div className="flex items-center justify-center text-5xl md:text-6xl font-bold mb-6 text-white">
              <span>ADAPTI</span>
              <span className="text-primary">Q</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-bold mb-6 text-white">
              Reach your fitness goals with AI.
            </h1>
            <p className="text-white/90 text-lg md:text-xl mb-8 max-w-2xl mx-auto">
              Personalized training plans based on your fitness data
            </p>
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90 text-primary-foreground text-lg px-8 py-6"
              onClick={handleRegisterClick}
            >
              REGISTER - AND START YOUR PLAN RIGHT AWAY
            </Button>
          </div>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-30 left-1/2 transform -translate-x-1/2 z-10">
          <div className="animate-bounce">
            <svg 
              className="w-6 h-6 text-white/80 hover:text-white transition-colors duration-300" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </div>

      {/* Section Divider */}
      <div className="border-t border-border/50"></div>

      {/* Skills Section */}
      <div className="bg-muted/20 py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4 text-primary inline-block border-b-4 border-primary pb-2">
              Improve your skills - fast, easy and safe!
            </h2>
            <p className="text-muted-foreground max-w-4xl mx-auto mt-6">
              Whether you're training for your first 10K, preparing for a
              marathon, or just trying to build a consistent fitness routine,
              ADAPTIQ helps you train more effectively by turning your fitness
              tracker data into adaptive, AI-powered training plans. Each plan
              evolves with your performance, fits around your schedule, and keeps
              you on track toward your goals, without burnout or guesswork.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Running */}
            <div className="group">
              <div className="overflow-hidden rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 mb-4">
                <div className="relative h-64">
                  <img
                    src={runningImage}
                    alt="Running Training"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent">
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-xl font-bold mb-1">Running</h3>
                      <p className="text-sm opacity-90">Personalized running plans for any distance</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Swimming */}
            <div className="group">
              <div className="overflow-hidden rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 mb-4">
                <div className="relative h-64">
                  <img
                    src={swimmingImage}
                    alt="Swimming Training"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent">
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-xl font-bold mb-1">Swimming</h3>
                      <p className="text-sm opacity-90">Master your technique in the water</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Cycling */}
            <div className="group">
              <div className="overflow-hidden rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 mb-4">
                <div className="relative h-64">
                  <img
                    src={cyclingImage}
                    alt="Cycling Training"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent">
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-xl font-bold mb-1">Cycling</h3>
                      <p className="text-sm opacity-90">Build endurance on two wheels</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section Divider */}
      <div className="border-t border-border/50"></div>

      {/* Premium Features Section */}
      <div className="bg-background py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h1 className="text-3xl font-bold mb-4 text-primary inline-block border-b-4 border-primary pb-2">
              Take your training to the next level - Go Premium
            </h1>
            <h3 className="text-xl font-semibold mb-4 mt-6">
              Your first plan is on us.
            </h3>
            <p className="text-muted-foreground max-w-4xl mx-auto">
              Get your first personalized training plan at no cost. Want your
              plan to evolve with your progress and sync with your calendar? Go
              Premium and unlock the full{" "}
              <span className="font-semibold text-primary">ADAPTIQ</span> experience.{" "}
              <span className="font-semibold">
                Explore our Premium features below.
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* AI Training Plan Card */}
            <Card className="border-border shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <CardTitle className="text-lg">AI Training Plan</CardTitle>
                    <CardDescription>
                      Your plan adapts to your performance
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4">
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4" />
                    </svg>
                    Plan adjusts based on your completed activities
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    AI analyzes your performance trends
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z" />
                    </svg>
                    Intelligent recommendations for better results
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <blockquote className="p-4 bg-primary/5 border-l-4 border-primary rounded-r-lg w-full">
                  <p className="text-muted-foreground italic">
                    "The AI coach feels like having a personal trainer who knows exactly when to push you and when to let you recover"
                  </p>
                </blockquote>
              </CardFooter>
            </Card>

            {/* Calendar Integration Card */}
            <Card className="border-border shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <CardTitle className="text-lg">Calendar Integration</CardTitle>
                    <CardDescription>
                      Seamlessly integrate your training schedule with your personal calendar
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4">
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Export to Google Calendar, Outlook, or Apple Calendar
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Automatic sync with real-time updates
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    Never miss a workout with smart notifications
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <blockquote className="p-4 bg-primary/5 border-l-4 border-primary rounded-r-lg w-full">
                  <p className="text-muted-foreground italic">
                    "Keep your training on track by having all your workouts visible in your daily schedule"
                  </p>
                </blockquote>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>

      {/* Section Divider */}
      <div className="border-t border-border/50"></div>

      {/* Features Section */}
      <div className="bg-muted/20 py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-primary inline-block border-b-4 border-primary pb-2">Key Features</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-5xl mx-auto mt-8">
            {/* Feature 1 */}
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-primary"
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
              <p className="text-muted-foreground">
                Smart training plans that adapt to your progress and goals.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-primary"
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
              <p className="text-muted-foreground">
                Monitor your achievements and stay motivated with detailed
                analytics.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-primary"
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
              <p className="text-muted-foreground">
                Custom workout routines tailored to your fitness level and goals.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Section Divider */}
      <div className="border-t border-border/50"></div>

      {/* CTA Section */}
      <div className="bg-background py-16">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4 text-primary inline-block border-b-4 border-primary pb-2">
            Ready to Transform Your Training?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto mt-8">
            Join thousands of athletes who have already improved their
            performance with AdaptiQ's AI-powered training plans. Starting at
            just 9.99€/month.
          </p>
          <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
            Get Premium Now
          </Button>
        </div>
      </div>
    </>
  );
}