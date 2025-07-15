import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy } from "lucide-react";
import * as LucideIcons from "lucide-react";

export default function Achievements({ achievements }) {
  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-yellow-100 rounded-lg">
            <Trophy className="w-5 h-5 text-yellow-600" />
          </div>
          <CardTitle className="text-lg">Achievements</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-2 gap-4">
          {achievements.length > 0 ? (
            achievements.map((achievement, index) => {
              const IconComponent = LucideIcons[achievement.icon] || Trophy;
              return (
                <div
                  key={index}
                  className="flex items-center justify-center p-4 bg-gray-50 rounded-lg group relative"
                  title={achievement.name}
                >
                  <IconComponent className="w-8 h-8 text-purple-600" />
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                    {achievement.name}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-2 text-center text-gray-500 py-4">
              No achievements yet
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
