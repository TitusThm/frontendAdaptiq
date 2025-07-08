import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { format } from "date-fns";
import { Bike, Waves, Footprints, Layers, Moon } from "lucide-react";
import { formatSessionType } from "../utils/formatters";
import { RouteMap } from "./RouteMap";

export function ActivityDetails({ open, onOpenChange, activity }) {
  if (!activity) return null;

  // Helper functions for formatting
  const formatDistance = (distanceMeters) => {
    if (!distanceMeters) return '—';
    return `${(distanceMeters / 1000).toFixed(2)} km`;
  };

  const formatDuration = (durationSeconds) => {
    if (!durationSeconds) return '—';
    const hours = Math.floor(durationSeconds / 3600);
    const minutes = Math.floor((durationSeconds % 3600) / 60);
    const seconds = durationSeconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else {
      return `${minutes}m ${seconds}s`;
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
      return `${min}:${sec.toString().padStart(2, '0')} /100m`;
    }
    return '—';
  };

  const formatSpeed = (speedMps) => {
    if (!speedMps) return '—';
    return `${(speedMps * 3.6).toFixed(2)} km/h`;
  };

  const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return '—';
    const date = new Date(dateTimeString);
    return {
      date: format(date, "EEEE, MMMM d, yyyy"),
      time: format(date, "HH:mm:ss")
    };
  };

  const getActivityIcon = (type) => {
    switch(type) {
      case 'RUNNING':
        return <Footprints className="w-3 h-3" />;
      case 'CYCLING':
        return <Bike className="w-3 h-3" />;
      case 'SWIMMING':
        return <Waves className="w-3 h-3" />;
      case 'MULTI_SPORT':
        return <Layers className="w-3 h-3" />;
      case 'REST':
        return <Moon className="w-3 h-3" />;
      default:
        return <Footprints className="w-3 h-3" />;
    }
  };

  const getActivityBadgeColor = (type) => {
    switch(type) {
      case 'RUNNING':
        return 'bg-green-100 text-green-800';
      case 'CYCLING':
        return 'bg-blue-100 text-blue-800';
      case 'SWIMMING':
        return 'bg-purple-100 text-purple-800';
      case 'MULTI_SPORT':
        return 'bg-orange-100 text-orange-800';
      case 'REST':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const startDateTime = formatDateTime(activity.startTime);
  const endDateTime = formatDateTime(activity.endTime);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[1200px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="mb-2">
            <DialogTitle className="text-2xl text-purple-600 mb-3">{activity.name || 'Activity Details'}</DialogTitle>
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold uppercase ${getActivityBadgeColor(activity.type)}`}>
                {getActivityIcon(activity.type)}
                {formatSessionType(activity.type)}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                activity.dataSource === 'STRAVA' 
                  ? 'bg-orange-100 text-orange-700'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {activity.dataSource === 'STRAVA' ? 'STRAVA' : 'MANUAL'}
              </span>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 py-4">
          {/* Left Column - Activity Details */}
          <div className="space-y-6">
            {/* Main Stats */}
            <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">DISTANCE</p>
              <p className="text-2xl font-bold text-purple-600">{formatDistance(activity.distance)}</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">DURATION</p>
              <p className="text-2xl font-bold text-purple-600">{formatDuration(activity.duration)}</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">PACE/SPEED</p>
              <p className="text-2xl font-bold text-purple-600">{formatPace(activity)}</p>
            </div>
          </div>

          {/* Date & Time Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-purple-600">Date & Time</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Start Date & Time</p>
                <p className="text-gray-900">{startDateTime.date}</p>
                <p className="text-gray-600">{startDateTime.time}</p>
              </div>
              {activity.endTime && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">End Date & Time</p>
                  <p className="text-gray-900">{endDateTime.date}</p>
                  <p className="text-gray-600">{endDateTime.time}</p>
                </div>
              )}
            </div>
          </div>

          {/* Performance Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-purple-600">Performance Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-700">Average Speed:</span>
                  <span className="text-gray-900">{formatSpeed(activity.averageSpeed)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-700">Distance (meters):</span>
                  <span className="text-gray-900">{activity.distance ? `${activity.distance} m` : '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-700">Duration (seconds):</span>
                  <span className="text-gray-900">{activity.duration ? `${activity.duration} s` : '—'}</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-700">Activity ID:</span>
                  <span className="text-gray-900 text-xs font-mono">{activity._id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-700">Data Source:</span>
                  <span className="text-gray-900">{activity.dataSource || 'MANUAL'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-700">Activity Type:</span>
                  <span className="text-gray-900">{activity.type}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Data (if available) */}
          {(activity.elevationGain || activity.maxSpeed || activity.averageHeartRate || activity.calories) && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-purple-600">Additional Data</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activity.elevationGain && (
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-700">Elevation Gain:</span>
                    <span className="text-gray-900">{activity.elevationGain} m</span>
                  </div>
                )}
                {activity.maxSpeed && (
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-700">Max Speed:</span>
                    <span className="text-gray-900">{formatSpeed(activity.maxSpeed)}</span>
                  </div>
                )}
                {activity.averageHeartRate && (
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-700">Avg Heart Rate:</span>
                    <span className="text-gray-900">{activity.averageHeartRate} bpm</span>
                  </div>
                )}
                {activity.calories && (
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-700">Calories:</span>
                    <span className="text-gray-900">{activity.calories} kcal</span>
                  </div>
                )}
              </div>
            </div>
          )}
          </div>

          {/* Right Column - Route Map */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-purple-600">Route</h3>
            <RouteMap 
              route={activity.route} 
              activityType={activity.type}
              className="h-[500px]"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className="bg-purple-600 text-white hover:bg-purple-700"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 