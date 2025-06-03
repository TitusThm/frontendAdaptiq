import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { cn } from "../lib/utils";
import { createActivity } from '../services/activityService';

// Activity type constants to match backend
const ActivityTypes = {
    RUNNING: 'RUNNING',
    CYCLING: 'CYCLING',
    SWIMMING: 'SWIMMING'
};

export function ActivityForm({ open, onOpenChange, onSuccess }) {
  const [formData, setFormData] = useState({
    sport: ActivityTypes.RUNNING,
    distance: '',
    distanceUnit: 'Kilometer',
    duration: '',
    title: '',
    date: '',
    startTime: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Convert duration from HH:mm:ss to seconds
      const [hours = 0, minutes = 0, seconds = 0] = formData.duration.split(':').map(Number);
      const durationInSeconds = (hours * 3600) + (minutes * 60) + seconds;

      // Convert distance to meters
      const distanceInMeters = formData.distanceUnit === 'Kilometer' 
        ? formData.distance * 1000 
        : formData.distance * 1609.34; // Miles to meters

      // Combine date and time with timezone handling
      const localDateTime = `${formData.date}T${formData.startTime}`;
      const startDateTime = new Date(localDateTime);
      
      // Add timezone offset to keep the local time as entered
      const timezoneOffset = startDateTime.getTimezoneOffset() * 60000; // Convert minutes to milliseconds
      const startDateTimeUTC = new Date(startDateTime.getTime() - timezoneOffset);
      const endDateTimeUTC = new Date(startDateTimeUTC.getTime() + (durationInSeconds * 1000));

      // Calculate average speed in meters per second
      const averageSpeed = distanceInMeters / durationInSeconds;

      const activityData = {
        type: formData.sport,
        startTime: startDateTimeUTC.toISOString(),
        endTime: endDateTimeUTC.toISOString(),
        distance: distanceInMeters,
        duration: durationInSeconds,
        averageSpeed,
        name: formData.title,
      };

      await createActivity(activityData);
      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to create activity:', error);
      // Here you might want to show an error message to the user
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Manual Activity</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 py-4">
            <div className="grid gap-2">
              <Label htmlFor="sport" className="text-purple-600">
                Sport
              </Label>
              <Select
                value={formData.sport}
                onValueChange={(value) => handleSelectChange('sport', value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a sport" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ActivityTypes.RUNNING}>Running</SelectItem>
                  <SelectItem value={ActivityTypes.CYCLING}>Cycling</SelectItem>
                  <SelectItem value={ActivityTypes.SWIMMING}>Swimming</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="distance" className="text-purple-600">
                  Distance
                </Label>
                <div className="flex">
                  <Input
                    id="distance"
                    name="distance"
                    type="number"
                    step="0.1"
                    value={formData.distance}
                    onChange={handleChange}
                    className={cn(
                      "rounded-r-none focus-visible:ring-purple-500",
                      "border-r-0"
                    )}
                    placeholder="6,5"
                  />
                  <Select
                    value={formData.distanceUnit}
                    onValueChange={(value) => handleSelectChange('distanceUnit', value)}
                  >
                    <SelectTrigger className={cn(
                      "w-[110px] rounded-l-none border-l-1",
                      "focus-visible:ring-purple-500"
                    )}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Kilometer">Kilometer</SelectItem>
                      <SelectItem value="Miles">Miles</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="duration" className="text-purple-600">
                  Duration
                </Label>
                <Input
                  id="duration"
                  name="duration"
                  type="time"
                  step="1"
                  value={formData.duration}
                  onChange={handleChange}
                  className="focus-visible:ring-purple-500"
                  placeholder="--:--:--"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="title" className="text-purple-600">
                Title
              </Label>
              <Input
                id="title"
                name="title"
                placeholder="Wake up run"
                value={formData.title}
                onChange={handleChange}
                className="focus-visible:ring-purple-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="date" className="text-purple-600">
                  Date
                </Label>
                <Input
                  id="date"
                  name="date"
                  type="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="focus-visible:ring-purple-500"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="startTime" className="text-purple-600">
                  Start Time
                </Label>
                <Input
                  id="startTime"
                  name="startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={handleChange}
                  className="focus-visible:ring-purple-500"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-purple-200 text-purple-700 hover:bg-purple-50"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              className="bg-purple-600 text-white hover:bg-purple-700"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 