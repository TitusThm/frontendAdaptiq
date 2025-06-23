import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Progress } from "../../components/ui/progress";
import { Info, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import { ActivityForm } from "../../components/ActivityForm";
import { getUserActivities } from "../../services/activityService";
import { format } from "date-fns";

export default function Dashboard() {
  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchActivities = async () => {
    try {
      const data = await getUserActivities();
      setActivities(data);
    } catch (error) {
      console.error('Failed to fetch activities:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  // Format pace from m/s to min/km
  const formatPace = (speedMps) => {
    const pacePerKm = (1000 / speedMps) / 60; // Convert to minutes per km
    const minutes = Math.floor(pacePerKm);
    const seconds = Math.round((pacePerKm - minutes) * 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}/km`;
  };

  // Format duration from seconds to MM:SS
  const formatDuration = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}min ${remainingSeconds}s`;
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-4xl font-bold text-purple-600">Your Training Overview</h1>
      <a href="https://www.strava.com/oauth/authorize?client_id=161844&response_type=code&redirect_uri=http://localhost:3000/strava/callback&approval_prompt=auto&scope=activity:read_all">
        <Button className="hidden bg-orange-500 sm:flex">
          <Plus className="mr-2" size={20} />
          Get Strava Data
        </Button>
      </a>
    </div>
      
      {/* Main grid container with 2 columns */}
      <div className="grid grid-cols-1 md:[grid-template-columns:1.5fr_1fr] gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Training Overview Section */}
          <div className="grid md:[grid-template-columns:1fr_2fr] gap-6">
            {/* Week Progress */}
            <Card>
              <CardHeader>
                <CardTitle>Week Progress</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-4xl font-bold">50 km</div>
                <CardDescription>Total Distance</CardDescription>
              </CardContent>
            </Card>

            {/* AI Coach Update */}
            <Card className="bg-purple-600 text-white">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Info size={24} />
                  <h3 className="text-xl font-semibold">AI Coach Update</h3>
                </div>
                <p>Your plan has been adjusted based on your recent performance. You're making great progress!</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activities Section */}
          <section className="h-[calc(100vh-24rem)] flex flex-col">
            <h2 className="text-2xl font-bold mb-4">Recent Activities</h2>
            <div className="space-y-4 overflow-y-auto flex-1 pr-2">
              {isLoading ? (
                <Card>
                  <CardContent className="pt-6">
                    <p>Loading activities...</p>
                  </CardContent>
                </Card>
              ) : activities.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <p>No activities yet. Add your first activity!</p>
                  </CardContent>
                </Card>
              ) : (
                activities.map((activity) => (
                  <Card key={activity._id}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-semibold">{activity.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(activity.startTime), "MMM d, yyyy 'at' h:mm a")}
                          </p>
                          <div className="grid grid-cols-3 gap-4 mt-2">
                            <div>
                              <p className="text-sm text-muted-foreground">DISTANCE</p>
                              <p className="font-semibold">{(activity.distance / 1000).toFixed(2)} km</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">PACE</p>
                              <p className="font-semibold">{formatPace(activity.averageSpeed)}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">TIME</p>
                              <p className="font-semibold">{formatDuration(activity.duration)}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            <Button 
              className="w-full mt-4" 
              variant="secondary"
              onClick={() => setIsAddActivityOpen(true)}
            >
              <Plus className="mr-2" size={20} />
              Add Activity
            </Button>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Current Goal Section */}
          <Card>
            <CardHeader>
              <CardTitle>Current Goal</CardTitle>
            </CardHeader>
            <CardContent>
              <h3 className="text-2xl font-bold text-purple-600 mb-2">Marathon</h3>
              <Progress value={74} className="mb-4" />
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-muted-foreground">Days Left</p>
                  <p className="text-2xl font-bold">23</p>
                </div>
                <div className="bg-purple-100 p-4 rounded-lg">
                  <p className="text-sm text-purple-600">Streak</p>
                  <p className="text-2xl font-bold text-purple-600">10 days</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Next Training Session */}
          <Card>
            <CardHeader>
              <CardTitle>Next Training Session</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold text-purple-600">Recovery Run</h3>
                  <p className="text-muted-foreground">01.06.2025</p>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">DISTANCE</p>
                    <p className="font-semibold">6 km</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">PACE</p>
                    <p className="font-semibold">6:40 min/km</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">INTENSITY</p>
                    <p className="font-semibold">Zone 2</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  This easy-paced run helps your body recover while maintaining cardiovascular fitness. Keep a comfortable pace where conversation is possible.
                </p>
                <div className="flex gap-4 mt-4">
                  <Button variant="outline" className="flex-1">Skip</Button>
                  <Button variant="outline" className="flex-1">Reschedule</Button>
                  <Button className="flex-1">Open</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ActivityForm
        open={isAddActivityOpen}
        onOpenChange={setIsAddActivityOpen}
        onSuccess={fetchActivities}
      />
    </div>
  );
}