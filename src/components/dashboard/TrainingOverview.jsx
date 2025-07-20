import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import AICoachUpdate from "./AICoachUpdate";

// Dashboard training overview showing weekly distance and AI coach updates
export default function TrainingOverview({ weekDistance, trainingPlan, userData }) {
  return (
    // Grid layout: weekly stats + AI coach section
    <div className="grid md:[grid-template-columns:1fr_2fr] gap-6">
      {/* This Week */}
      <Card>
        <CardHeader>
          <CardTitle>This Week</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <div className="text-4xl font-bold whitespace-nowrap">{weekDistance} km</div>
          <CardDescription>Total Distance</CardDescription>
        </CardContent>
      </Card>

      {/* AI Coach Update */}
      <AICoachUpdate 
        trainingPlan={trainingPlan} 
        userData={userData}
      />
    </div>
  );
} 