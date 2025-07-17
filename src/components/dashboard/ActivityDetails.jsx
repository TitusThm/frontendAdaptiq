import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { format } from "date-fns";
import { 
  Bike, 
  Waves, 
  Footprints, 
  Layers, 
  Moon, 
  Ruler, 
  Timer, 
  Zap, 
  Clock,
  MapPin,
  Info
} from "lucide-react";
import { formatSessionType } from "../../utils/formatters";
import { RouteMap } from "./RouteMap";
import { cn } from "../../lib/utils";

// Sport configurations matching ActivityForm
const sportConfigs = {
  RUNNING: {
    icon: Footprints,
    color: "green",
    gradient: "from-green-400 to-emerald-600",
    bgGradient: "from-green-50 to-emerald-50",
    borderColor: "border-green-200",
    textColor: "text-green-700",
    paceUnit: "min/km",
  },
  CYCLING: {
    icon: Bike,
    color: "blue",
    gradient: "from-blue-400 to-cyan-600",
    bgGradient: "from-blue-50 to-cyan-50",
    borderColor: "border-blue-200",
    textColor: "text-blue-700",
    paceUnit: "km/h",
  },
  SWIMMING: {
    icon: Waves,
    color: "purple",
    gradient: "from-purple-400 to-violet-600",
    bgGradient: "from-purple-50 to-violet-50",
    borderColor: "border-purple-200",
    textColor: "text-purple-700",
    paceUnit: "min/100m",
  },
  MULTI_SPORT: {
    icon: Layers,
    color: "orange",
    gradient: "from-orange-400 to-amber-600",
    bgGradient: "from-orange-50 to-amber-50",
    borderColor: "border-orange-200",
    textColor: "text-orange-700",
    paceUnit: "mixed",
  },
  REST: {
    icon: Moon,
    color: "gray",
    gradient: "from-gray-400 to-slate-600",
    bgGradient: "from-gray-50 to-slate-50",
    borderColor: "border-gray-200",
    textColor: "text-gray-700",
    paceUnit: "—",
  },
};

export function ActivityDetails({ open, onOpenChange, activity }) {
  if (!activity) return null;

  const currentSportConfig = sportConfigs[activity.type] || sportConfigs.RUNNING;
  const SportIcon = currentSportConfig.icon;

  // Helper functions for formatting
  const formatDistance = (distanceMeters) => {
    if (!distanceMeters) return '—';
    const km = (distanceMeters / 1000).toFixed(2);
    return `${km} km`;
  };

  const formatDuration = (durationSeconds) => {
    if (!durationSeconds) return '—';
    const hours = Math.floor(durationSeconds / 3600);
    const minutes = Math.floor((durationSeconds % 3600) / 60);
    const seconds = durationSeconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
  };

  const formatPace = (activity) => {
    if (activity.type === 'RUNNING') {
      if (!activity.averageSpeed) return '—';
      const pace = 1000 / activity.averageSpeed / 60;
      const min = Math.floor(pace);
      const sec = Math.round((pace - min) * 60);
      return `${min}:${sec.toString().padStart(2, '0')} min/km`;
    } else if (activity.type === 'CYCLING') {
      return activity.averageSpeed ? `${(activity.averageSpeed * 3.6).toFixed(1)} km/h` : '—';
    } else if (activity.type === 'SWIMMING') {
      if (!activity.distance || !activity.duration) return '—';
      const minPer100m = (activity.duration / 60) / (activity.distance / 100);
      const min = Math.floor(minPer100m);
      const sec = Math.round((minPer100m - min) * 60);
      return `${min}:${sec.toString().padStart(2, '0')} min/100m`;
    }
    return '—';
  };

  const formatStartTime = (dateTimeString) => {
    if (!dateTimeString) return { date: '—', time: '—' };
    const date = new Date(dateTimeString);
    return {
      date: format(date, "EEEE, d MMM yyyy"),
      time: format(date, "HH:mm")
    };
  };

  const startDateTime = formatStartTime(activity.startTime);
  const hasRouteData = activity.route && activity.route.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-3 pb-6">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-full bg-gradient-to-br ${currentSportConfig.gradient} shadow-lg`}
            >
              <SportIcon className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                {activity.name || 'Activity Details'}
              </DialogTitle>
              <div className="space-y-1 mt-2">
                <div className="flex items-center gap-2">
                  <p className="text-sm text-gray-600">
                    {formatSessionType(activity.type)}
                  </p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    activity.dataSource === 'STRAVA' 
                      ? 'bg-orange-100 text-orange-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {activity.dataSource === 'STRAVA' ? 'STRAVA' : 'MANUAL'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>{startDateTime.time} • {startDateTime.date}</span>
                </div>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Column - Activity Data (40% width) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Main Stats Grid */}
            <div className="grid grid-cols-1 gap-4">
              {/* Distance */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Distance</span>
                </div>
                <div className={cn(
                  "p-4 rounded-lg border-2 transition-all text-center",
                  `bg-gradient-to-r ${currentSportConfig.bgGradient}`,
                  currentSportConfig.borderColor
                )}>
                  <p className={`text-3xl font-bold ${currentSportConfig.textColor}`}>
                    {formatDistance(activity.distance)}
                  </p>
                </div>
              </div>

              {/* Duration */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Timer className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Duration</span>
                </div>
                <div className={cn(
                  "p-4 rounded-lg border-2 transition-all text-center",
                  `bg-gradient-to-r ${currentSportConfig.bgGradient}`,
                  currentSportConfig.borderColor
                )}>
                  <p className={`text-3xl font-bold ${currentSportConfig.textColor}`}>
                    {formatDuration(activity.duration)}
                  </p>
                </div>
              </div>

              {/* Average Pace */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Average Pace</span>
                </div>
                <div className={cn(
                  "p-4 rounded-lg border-2 transition-all text-center",
                  `bg-gradient-to-r ${currentSportConfig.bgGradient}`,
                  currentSportConfig.borderColor
                )}>
                  <p className={`text-3xl font-bold ${currentSportConfig.textColor}`}>
                    {formatPace(activity)}
                  </p>
                </div>
              </div>
            </div>

            {/* Additional Details */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Additional Details</span>
              </div>
              
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Average Speed</span>
                    <span className="text-sm font-medium text-gray-900">
                      {activity.averageSpeed ? `${(activity.averageSpeed * 3.6).toFixed(2)} km/h` : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Elevation Gain</span>
                    <span className="text-sm font-medium text-gray-900">
                      {activity.totalElevationGain ? `${activity.totalElevationGain} m` : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Avg Heart Rate</span>
                    <span className="text-sm font-medium text-gray-900">
                      {activity.averageHeartRate ? `${activity.averageHeartRate} bpm` : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Calories</span>
                    <span className="text-sm font-medium text-gray-900">
                      {activity.calories ? `${activity.calories} kcal` : '—'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Route Map (60% width) */}
          <div className="lg:col-span-3 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Route</span>
              </div>
              
              <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
                {hasRouteData ? (
                  <RouteMap 
                    route={activity.route} 
                    activityType={activity.type}
                    className="h-[510px]"
                  />
                ) : (
                  <div className="h-[510px] flex items-center justify-center bg-gray-50">
                    <div className="text-center">
                      <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-sm text-gray-600">No route data available</p>
                      <p className="text-xs text-gray-500 mt-1">
                        GPS tracking was not enabled for this activity
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 