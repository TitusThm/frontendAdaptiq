import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { useNavigate } from "react-router-dom";
import cyclingImage from "../../assets/cycling.jpg";
import swimmingImage from "../../assets/swimming.jpg";
import runningImage from "../../assets/running.jpg";
import {
  Zap,
  BarChart3,
  Calendar,
  FileText,
  TrendingUp,
  Link,
} from "lucide-react";

export default function Home() {
  const navigate = useNavigate();

  const handleRegisterClick = () => {
    navigate("/signup");
  };

  return (
    <>
      {/* Header shadow transition */}
      <div className="h-2 bg-gradient-to-b from-primary/15 via-primary/5 to-transparent shadow-md"></div>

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
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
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
              evolves with your performance and keeps you on track toward your
              goals, without burnout or guesswork.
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
                      <p className="text-sm opacity-90">
                        Personalized running plans for any distance
                      </p>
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
                      <p className="text-sm opacity-90">
                        Master your technique in the water
                      </p>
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
                      <p className="text-sm opacity-90">
                        Build endurance on two wheels
                      </p>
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

      {/* Start Your Journey Section */}
      <div className="bg-muted/20 py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-primary inline-block border-b-4 border-primary pb-2">
              Start Your Journey
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mt-6">
              Get started with these essential features at no cost.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-5xl mx-auto mt-8">
            {/* Feature 1 */}
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Your First Training Plan
              </h3>
              <p className="text-muted-foreground">
                Get a custom training plan based on your fitness level, goals,
                and event date.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Streaks & Progress</h3>
              <p className="text-muted-foreground">
                Track your workout streaks and see your progress bar toward your
                goal date.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Link className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Fitness Tracker Integration
              </h3>
              <p className="text-muted-foreground">
                Connect with Strava to automatically log your activities.
              </p>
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
              Premium and unlock the full ADAPTIQ experience.{" "}
              <span className="font-semibold">
                Explore our Premium features below.
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* AI Training Plan Card */}
            <Card className="border-border shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <Zap className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">
                      AI-Powered Training
                    </CardTitle>
                    <CardDescription>
                      Your plan adapts to your performance with AI support
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 list-disc list-outside pl-5">
                  <li className="text-muted-foreground">
                    Plan adjusts based on your completed activities
                  </li>
                  <li className="text-muted-foreground">
                    Ask Q – your personal fitness & health chatbot
                  </li>
                  <li className="text-muted-foreground">
                    Intelligent recommendations for better results
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <blockquote className="p-4 bg-primary/5 border-l-4 border-primary rounded-r-lg w-full">
                  <p className="text-muted-foreground italic">
                    "Like having a personal trainer who knows when to push and
                    when to rest"
                  </p>
                </blockquote>
              </CardFooter>
            </Card>

            {/* Advanced Analytics Card */}
            <Card className="border-border shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <BarChart3 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">
                      Advanced Analytics
                    </CardTitle>
                    <CardDescription>
                      Track your progress with detailed insights
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 list-disc list-outside pl-5">
                  <li className="text-muted-foreground">
                    Detailed analytics to track your progress and trends
                  </li>
                  <li className="text-muted-foreground">
                    Performance metrics and trends analysis
                  </li>
                  <li className="text-muted-foreground">
                    Better understand your improvements over time
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <blockquote className="p-4 bg-primary/5 border-l-4 border-primary rounded-r-lg w-full">
                  <p className="text-muted-foreground italic">
                    "Having detailed insights into my performance helps me stay
                    motivated and see real progress"
                  </p>
                </blockquote>
              </CardFooter>
            </Card>

            {/* Calendar Integration Card */}
            <Card className="border-border shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <Calendar className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">
                      Calendar Integration
                    </CardTitle>
                    <CardDescription>
                      Seamlessly integrate your training schedule
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 list-disc list-outside pl-5">
                  <li className="text-muted-foreground">
                    Export your training plan as an ICS calendar file
                  </li>
                  <li className="text-muted-foreground">
                    One-click import to any calendar app of your choice
                  </li>
                  <li className="text-muted-foreground">
                    Email notifications to stay on top of your schedule
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <blockquote className="p-4 bg-primary/5 border-l-4 border-primary rounded-r-lg w-full">
                  <p className="text-muted-foreground italic">
                    "Keep your training on track by having all your workouts
                    visible in your daily schedule"
                  </p>
                </blockquote>
              </CardFooter>
            </Card>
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
            performance with ADAPTIQ's AI-powered training plans. Get even more
            with ADAPTIQ Premium — at just 9.99€/month.
          </p>
          <Button
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={handleRegisterClick}
          >
            Start Your Free Training Plan
          </Button>
        </div>
      </div>
    </>
  );
}
