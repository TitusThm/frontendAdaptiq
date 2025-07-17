import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Info, Pencil, Trash2, MoreVertical, Bike, Waves, Footprints, Layers, Moon } from "lucide-react";
import { format } from "date-fns";
import { formatSessionType } from "@/utils/formatters";
// Formatting functions
/**
 * Format duration from seconds or minutes
 */
const formatDuration = (secondsOrMinutes) => {
  if (secondsOrMinutes == null) return '—';
  // If less than 1000, assume minutes; if more, assume seconds
  if (secondsOrMinutes > 1000) {
    const minutes = Math.floor(secondsOrMinutes / 60);
    const remainingSeconds = secondsOrMinutes % 60;
    return `${minutes}min ${remainingSeconds}s`;
  }
  return `${secondsOrMinutes} min`;
};

/**
 * Format activity pace by type
 */
const formatActivityPace = (activity) => {
  if (activity.type === 'RUNNING') {
    // min/km
    if (!activity.averageSpeed) return '—';
    const pace = 1000 / activity.averageSpeed / 60;
    const min = Math.floor(pace);
    const sec = Math.round((pace - min) * 60);
    return `${min}:${sec.toString().padStart(2, '0')} min/km`;
  } else if (activity.type === 'CYCLING') {
    // km/h
    return activity.averageSpeed ? (activity.averageSpeed * 3.6).toFixed(1) + ' km/h' : '—';
  } else if (activity.type === 'SWIMMING') {
    // min/100m
    if (!activity.distance || !activity.duration) return '—';
    const minPer100m = (activity.duration / 60) / (activity.distance / 100);
    const min = Math.floor(minPer100m);
    const sec = Math.round((minPer100m - min) * 60);
    return `${min}:${sec.toString().padStart(2, '0')} /100m`;
  }
  return '—';
};

export default function ActivityCard({ 
  activity, 
  onActivityClick, 
  onEditClick, 
  onDeleteClick 
}) {
  // Accent color and icon by type
  let accent = 'bg-green-500';
  let icon = <Footprints className="w-3 h-3" />;
  let badge = 'bg-green-100 text-green-800';
  
  if (activity.type === 'CYCLING') {
    accent = 'bg-blue-500';
    icon = <Bike className="w-3 h-3" />;
    badge = 'bg-blue-100 text-blue-800';
  } else if (activity.type === 'SWIMMING') {
    accent = 'bg-purple-500';
    icon = <Waves className="w-3 h-3" />;
    badge = 'bg-purple-100 text-purple-800';
  } else if (activity.type === 'MULTI_SPORT') {
    accent = 'bg-orange-500';
    icon = <Layers className="w-3 h-3" />;
    badge = 'bg-orange-100 text-orange-800';
  } else if (activity.type === 'REST') {
    accent = 'bg-gray-500';
    icon = <Moon className="w-3 h-3" />;
    badge = 'bg-gray-100 text-gray-800';
  }

  return (
    <div className="flex">
      <Card 
        className="flex-1 shadow-md rounded-lg bg-white cursor-pointer hover:shadow-lg transition-shadow"
        onClick={() => onActivityClick(activity)}
      >
        <CardContent className="pt-0 pb-3 px-3">
          <div className="flex items-center justify-between mb-1 w-full">
            {/* Sports badge on the left */}
            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${badge}`}>
              {icon}{formatSessionType(activity.type)}
            </span>
            {/* Date badge and three-dot menu on the right */}
            <div className="flex items-center gap-1">
              {/* Data source badge */}
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                activity.dataSource === 'STRAVA' 
                  ? 'bg-orange-100 text-orange-700'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {activity.dataSource === 'STRAVA' ? 'STRAVA' : 'MANUAL'}
              </span>
              <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full text-[10px] font-medium">
                {format(new Date(activity.startTime), "dd MMM yyyy")}
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button 
                    className="p-1 rounded hover:bg-gray-100 focus:outline-none"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="w-4 h-4 text-gray-500" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-32">
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation();
                      onActivityClick(activity);
                    }} 
                    className="text-gray-700"
                  >
                    <Info className="w-4 h-4 mr-2" /> Details
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditClick(activity);
                    }} 
                    className={`text-gray-700 ${activity.dataSource === 'STRAVA' ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={activity.dataSource === 'STRAVA'}
                  >
                    <Pencil className="w-4 h-4 mr-2" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteClick(activity._id);
                    }} 
                    className={`text-red-600 ${activity.dataSource === 'STRAVA' ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={activity.dataSource === 'STRAVA'}
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <h3 className="font-semibold text-base mb-0.5 truncate">{activity.name}</h3>
          <div className="grid grid-cols-3 gap-2 mt-1">
            <div className="text-center">
              <p className="text-[10px] text-muted-foreground">DISTANCE</p>
              <p className="font-bold text-base text-black">{(activity.distance / 1000).toFixed(2)} km</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-muted-foreground">PACE</p>
              <p className="font-bold text-base text-black">{formatActivityPace(activity)}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-muted-foreground">TIME</p>
              <p className="font-bold text-base text-black">{formatDuration(activity.duration)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 