import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Progress } from "../../components/ui/progress";
import { Info, Plus } from "lucide-react";
import MainLayout from "../../components/layouts/MainLayout";

export default function Dashboard() {
  return (
    <MainLayout>
      <div className="container mx-auto p-6 max-w-7xl">
        <h1 className="text-4xl font-bold text-purple-600 mb-6">Your Training Overview</h1>
        
        {/* Main grid container with 2 columns */}
        <div className="grid grid-cols-1 md:[grid-template-columns:1.5fr_1fr] gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Training Overview Section */}
            <div className="grid md:[grid-template-columns:1fr_2fr] gap-6">              {/* Week Progress */}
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
            <section>
              <h2 className="text-2xl font-bold mb-4">Recent Activities</h2>
              <div className="space-y-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-semibold">Evening Run</h3>
                        <p className="text-sm text-muted-foreground">May 27, 2025 at 6:44 PM</p>
                        <div className="grid grid-cols-3 gap-4 mt-2">
                          <div>
                            <p className="text-sm text-muted-foreground">DISTANCE</p>
                            <p className="font-semibold">5.06 km</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">PACE</p>
                            <p className="font-semibold">5:21/km</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">TIME</p>
                            <p className="font-semibold">27min 3s</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Button className="w-full" variant="secondary">
                  <Plus className="mr-2" size={20} />
                  Add Activity
                </Button>
              </div>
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
      </div>
    </MainLayout>
  );
}

export default function Dashboard() {
  return <div>Dashboard</div>;
}
