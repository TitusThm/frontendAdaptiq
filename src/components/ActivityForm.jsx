import { useState, useEffect, useCallback } from "react";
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
import { createActivity, updateActivity } from "../services/activityService";
import {
  Footprints,
  Bike,
  Waves,
  Calendar,
  Clock,
  Timer,
  Ruler,
  Trophy,
  Zap,
  Info,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import React from "react";
import ReactConfetti from "react-confetti";
import { toast } from "sonner";

// Activity type constants to match backend
const ActivityTypes = {
  RUNNING: "RUNNING",
  CYCLING: "CYCLING",
  SWIMMING: "SWIMMING",
};

// Sport configurations with icons, colors, and units
const sportConfigs = {
  [ActivityTypes.RUNNING]: {
    icon: Footprints,
    color: "green",
    gradient: "from-green-400 to-emerald-600",
    bgGradient: "from-green-50 to-emerald-50",
    borderColor: "border-green-200",
    textColor: "text-green-700",
    paceUnit: "min/km",
    placeholders: {
      distance: "5.0",
      title: "Morning run",
      duration: "25:30",
    },
  },
  [ActivityTypes.CYCLING]: {
    icon: Bike,
    color: "blue",
    gradient: "from-blue-400 to-cyan-600",
    bgGradient: "from-blue-50 to-cyan-50",
    borderColor: "border-blue-200",
    textColor: "text-blue-700",
    paceUnit: "km/h",
    placeholders: {
      distance: "25.0",
      title: "Bike ride",
      duration: "1:15:00",
    },
  },
  [ActivityTypes.SWIMMING]: {
    icon: Waves,
    color: "purple",
    gradient: "from-purple-400 to-violet-600",
    bgGradient: "from-purple-50 to-violet-50",
    borderColor: "border-purple-200",
    textColor: "text-purple-700",
    paceUnit: "min/100m",
    placeholders: {
      distance: "1.5",
      title: "Swimming session",
      duration: "45:00",
    },
  },
};

export function ActivityForm({ open, onOpenChange, onSuccess, activity }) {
  const [formData, setFormData] = useState({
    sport: ActivityTypes.RUNNING,
    distance: "",
    distanceUnit: "Kilometer",
    duration: "",
    title: "",
    date: "",
    startTime: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [calculatedPace, setCalculatedPace] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);

  // Calculate and display pace in real-time
  const calculatePace = useCallback((distance, duration, sport) => {
    if (!distance || !duration || !sport) {
      setCalculatedPace(null);
      return;
    }

    try {
      const distanceNum = parseFloat(distance);
      if (isNaN(distanceNum) || distanceNum <= 0) {
        setCalculatedPace(null);
        return;
      }

      // Parse duration (support both MM:SS and HH:MM:SS)
      const timeParts = duration.split(":").map(Number);
      let totalMinutes = 0;

      if (timeParts.length === 2) {
        // MM:SS format
        totalMinutes = timeParts[0] + timeParts[1] / 60;
      } else if (timeParts.length === 3) {
        // HH:MM:SS format
        totalMinutes = timeParts[0] * 60 + timeParts[1] + timeParts[2] / 60;
      } else {
        setCalculatedPace(null);
        return;
      }

      if (totalMinutes <= 0) {
        setCalculatedPace(null);
        return;
      }

      let paceValue = "";

      if (sport === ActivityTypes.RUNNING) {
        // min/km
        const minPerKm = totalMinutes / distanceNum;
        const min = Math.floor(minPerKm);
        const sec = Math.round((minPerKm - min) * 60);
        paceValue = `${min}:${sec.toString().padStart(2, "0")} min/km`;
      } else if (sport === ActivityTypes.CYCLING) {
        // km/h
        const kmh = (distanceNum / totalMinutes) * 60;
        paceValue = `${kmh.toFixed(1)} km/h`;
      } else if (sport === ActivityTypes.SWIMMING) {
        // min/100m
        const minPer100m = totalMinutes / (distanceNum * 10);
        const min = Math.floor(minPer100m);
        const sec = Math.round((minPer100m - min) * 60);
        paceValue = `${min}:${sec.toString().padStart(2, "0")} min/100m`;
      }

      setCalculatedPace(paceValue);
    } catch (error) {
      console.error("Failed to calculate pace:", error);
      setCalculatedPace(null);
    }
  }, []);

  // Smart defaults when form opens
  useEffect(() => {
    if (open && !activity) {
      const now = new Date();
      const today = now.toISOString().slice(0, 10);
      const currentTime = now.toTimeString().slice(0, 5);

      setFormData({
        sport: ActivityTypes.RUNNING,
        distance: "",
        distanceUnit: "Kilometer",
        duration: "",
        title: "",
        date: today,
        startTime: currentTime,
      });
      setErrors({});
      setCalculatedPace(null);
    }
  }, [open, activity]);

  // Force English locale for date picker
  useEffect(() => {
    if (open) {
      // Try to set document language to English for the date picker
      const originalLang = document.documentElement.lang;
      document.documentElement.lang = "en";

      return () => {
        // Restore original language when dialog closes
        document.documentElement.lang = originalLang;
      };
    }
  }, [open]);

  // Effect to stop confetti after 5 seconds
  useEffect(() => {
    if (showConfetti) {
      const timer = setTimeout(() => {
        setShowConfetti(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showConfetti]);

  // Prefill form fields if editing
  useEffect(() => {
    if (activity && open) {
      const distanceKm = activity.distance
        ? (activity.distance / 1000).toString()
        : "";
      const durationSec = activity.duration || 0;

      // Convert seconds to MM:SS or HH:MM:SS format
      const hours = Math.floor(durationSec / 3600);
      const minutes = Math.floor((durationSec % 3600) / 60);
      const seconds = durationSec % 60;

      let durationStr = "";
      if (hours > 0) {
        durationStr = `${hours}:${minutes.toString().padStart(2, "0")}:${seconds
          .toString()
          .padStart(2, "0")}`;
      } else {
        durationStr = `${minutes}:${seconds.toString().padStart(2, "0")}`;
      }

      // Parse date and time from startTime
      let date = "",
        startTime = "";
      if (activity.startTime) {
        const d = new Date(activity.startTime);
        date = d.toISOString().slice(0, 10);
        startTime = d.toTimeString().slice(0, 5);
      }

      setFormData({
        sport: activity.type || ActivityTypes.RUNNING,
        distance: distanceKm,
        distanceUnit: "Kilometer",
        duration: durationStr,
        title: activity.name || "",
        date,
        startTime,
      });
      setErrors({});
      calculatePace(
        distanceKm,
        durationStr,
        activity.type || ActivityTypes.RUNNING
      );
    }
  }, [activity, open, calculatePace]);

  // Recalculate pace whenever relevant fields change
  useEffect(() => {
    calculatePace(formData.distance, formData.duration, formData.sport);
  }, [formData.distance, formData.duration, formData.sport, calculatePace]);

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.distance || parseFloat(formData.distance) <= 0) {
      newErrors.distance = "Distance must be greater than 0";
    }

    if (!formData.duration) {
      newErrors.duration = "Duration is required";
    }

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }

    if (!formData.date) {
      newErrors.date = "Date is required";
    }

    if (!formData.startTime) {
      newErrors.startTime = "Start time is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Parse duration (support both MM:SS and HH:MM:SS)
      const timeParts = formData.duration.split(":").map(Number);
      let durationInSeconds = 0;

      if (timeParts.length === 2) {
        // MM:SS format
        durationInSeconds = timeParts[0] * 60 + timeParts[1];
      } else if (timeParts.length === 3) {
        // HH:MM:SS format
        durationInSeconds =
          timeParts[0] * 3600 + timeParts[1] * 60 + timeParts[2];
      }

      // Convert distance to meters
      const distanceInMeters =
        formData.distanceUnit === "Kilometer"
          ? parseFloat(formData.distance) * 1000
          : parseFloat(formData.distance) * 1609.34; // Miles to meters

      // Combine date and time with timezone handling
      const localDateTime = `${formData.date}T${formData.startTime}`;
      const startDateTime = new Date(localDateTime);

      // Add timezone offset to keep the local time as entered
      const timezoneOffset = startDateTime.getTimezoneOffset() * 60000;
      const startDateTimeUTC = new Date(
        startDateTime.getTime() - timezoneOffset
      );
      const endDateTimeUTC = new Date(
        startDateTimeUTC.getTime() + durationInSeconds * 1000
      );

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

      let responseData;
      if (activity) {
        // Update existing activity
        responseData = await updateActivity(activity._id, activityData);
        console.log("Response data:", responseData);
      } else {
        // Create new activity
        responseData = await createActivity(activityData);

        // Check for new achievements
        if (responseData?.achievements?.createdAchievements?.length > 0) {
          // Show confetti
          setShowConfetti(true);

          // Show achievement notifications
          responseData.achievements.createdAchievements.forEach(
            (achievement) => {
              toast.success(`🏆 New Achievement: ${achievement.name}`, {
                description:
                  achievement.description || "Keep up the great work!",
                duration: 5000,
              });
            }
          );
        }
      }

      onSuccess?.(responseData);
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to save activity:", error);
      setErrors({ submit: "Failed to save activity. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user makes a selection
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const currentSportConfig = sportConfigs[formData.sport];
  const SportIcon = currentSportConfig.icon;

  return (
    <>
      {showConfetti && <ReactConfetti recycle={false} />}
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto">
          <DialogHeader className="space-y-3">
            <div className="flex items-center gap-3">
              <div
                className={`p-2.5 rounded-full bg-gradient-to-br ${currentSportConfig.gradient} shadow-lg`}
              >
                <SportIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                  {activity ? "Edit Activity" : "Add New Activity"}
                </DialogTitle>
                <p className="text-xs text-gray-600">
                  {activity
                    ? "Update your activity details"
                    : "Record your workout manually"}
                </p>
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Sport Selection */}
            <div className="space-y-2">
              <Label
                htmlFor="sport"
                className="text-sm font-medium text-gray-700 flex items-center gap-2"
              >
                <Trophy className="w-3.5 h-3.5" />
                Sport
              </Label>
              <Select
                value={formData.sport}
                onValueChange={(value) => handleSelectChange("sport", value)}
              >
                <SelectTrigger
                  className={cn(
                    "w-full h-9 text-left",
                    `bg-gradient-to-r ${currentSportConfig.bgGradient}`,
                    `${currentSportConfig.borderColor} border-2`,
                    "focus:ring-2 focus:ring-purple-200 transition-all"
                  )}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(sportConfigs).map(([type, config]) => {
                    const Icon = config.icon;
                    return (
                      <SelectItem
                        key={type}
                        value={type}
                        className="flex items-center gap-3 py-2"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`p-1 rounded-full bg-gradient-to-br ${config.gradient}`}
                          >
                            <Icon className="w-3 h-3 text-white" />
                          </div>
                          <span className="font-medium text-sm">
                            {type.charAt(0) + type.slice(1).toLowerCase()}
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Distance and Duration Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Distance */}
              <div className="space-y-2">
                <Label
                  htmlFor="distance"
                  className="text-sm font-medium text-gray-700 flex items-center gap-2"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Distance
                </Label>
                <div className="flex">
                  <Input
                    id="distance"
                    name="distance"
                    type="number"
                    step="0.01"
                    value={formData.distance}
                    onChange={handleChange}
                    className={cn(
                      "h-9 rounded-r-none border-r-0 focus:ring-2 focus:ring-purple-200",
                      errors.distance &&
                        "border-red-300 focus:border-red-300 focus:ring-red-100"
                    )}
                    placeholder={currentSportConfig.placeholders.distance}
                  />
                  <Select
                    value={formData.distanceUnit}
                    onValueChange={(value) =>
                      handleSelectChange("distanceUnit", value)
                    }
                  >
                    <SelectTrigger className="w-[85px] h-9 rounded-l-none border-l-0 focus:ring-2 focus:ring-purple-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Kilometer">km</SelectItem>
                      <SelectItem value="Miles">mi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {errors.distance && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.distance}
                  </p>
                )}
              </div>

              {/* Duration */}
              <div className="space-y-2">
                <Label
                  htmlFor="duration"
                  className="text-sm font-medium text-gray-700 flex items-center gap-2"
                >
                  <Timer className="w-3.5 h-3.5" />
                  Duration
                </Label>
                <div className="relative">
                  <Input
                    id="duration"
                    name="duration"
                    type="text"
                    value={formData.duration}
                    onChange={handleChange}
                    className={cn(
                      "h-9 pl-3 pr-14 focus:ring-2 focus:ring-purple-200",
                      errors.duration &&
                        "border-red-300 focus:border-red-300 focus:ring-red-100"
                    )}
                    placeholder={currentSportConfig.placeholders.duration}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">
                    {formData.sport === ActivityTypes.CYCLING
                      ? "HH:MM:SS"
                      : "MM:SS"}
                  </div>
                </div>
                {errors.duration && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.duration}
                  </p>
                )}
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <Info className="w-3 h-3" />
                  Format: MM:SS or HH:MM:SS
                </p>
              </div>
            </div>

            {/* Calculated Pace Display */}
            {calculatedPace && (
              <div
                className={cn(
                  "p-3 rounded-lg border-2 transition-all",
                  `bg-gradient-to-r ${currentSportConfig.bgGradient}`,
                  currentSportConfig.borderColor
                )}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`p-1.5 rounded-full bg-gradient-to-br ${currentSportConfig.gradient}`}
                  >
                    <Zap className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-600">
                      Your Pace
                    </p>
                    <p
                      className={`text-sm font-bold ${currentSportConfig.textColor}`}
                    >
                      {calculatedPace}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Title */}
            <div className="space-y-2">
              <Label
                htmlFor="title"
                className="text-sm font-medium text-gray-700"
              >
                Activity Title
              </Label>
              <Input
                id="title"
                name="title"
                placeholder={currentSportConfig.placeholders.title}
                value={formData.title}
                onChange={handleChange}
                className={cn(
                  "h-9 focus:ring-2 focus:ring-purple-200",
                  errors.title &&
                    "border-red-300 focus:border-red-300 focus:ring-red-100"
                )}
              />
              {errors.title && (
                <p className="text-red-500 text-xs flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.title}
                </p>
              )}
            </div>

            {/* Date and Time Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Date */}
              <div className="space-y-2">
                <Label
                  htmlFor="date"
                  className="text-sm font-medium text-gray-700 flex items-center gap-2"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Date
                </Label>
                <Input
                  id="date"
                  name="date"
                  type="date"
                  value={formData.date}
                  onChange={handleChange}
                  lang="en-US"
                  locale="en-US"
                  className={cn(
                    "h-9 focus:ring-2 focus:ring-purple-200",
                    "bg-white border-gray-300 rounded-md shadow-sm",
                    "[&::-webkit-calendar-picker-indicator]:cursor-pointer",
                    "[&::-webkit-calendar-picker-indicator]:opacity-70",
                    "[&::-webkit-calendar-picker-indicator]:hover:opacity-100",
                    "focus:border-purple-300 focus:ring-purple-200",
                    errors.date &&
                      "border-red-300 focus:border-red-300 focus:ring-red-100"
                  )}
                  style={{
                    colorScheme: "light",
                  }}
                  data-locale="en-US"
                />
                {errors.date && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.date}
                  </p>
                )}
              </div>

              {/* Start Time */}
              <div className="space-y-2">
                <Label
                  htmlFor="startTime"
                  className="text-sm font-medium text-gray-700 flex items-center gap-2"
                >
                  <Clock className="w-3.5 h-3.5" />
                  Start Time
                </Label>
                <Input
                  id="startTime"
                  name="startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={handleChange}
                  className={cn(
                    "h-9 focus:ring-2 focus:ring-purple-200",
                    errors.startTime &&
                      "border-red-300 focus:border-red-300 focus:ring-red-100"
                  )}
                />
                {errors.startTime && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.startTime}
                  </p>
                )}
              </div>
            </div>

            {/* Submit Error */}
            {errors.submit && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  {errors.submit}
                </p>
              </div>
            )}

            <DialogFooter className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1 h-9 border-gray-300 text-gray-700 hover:bg-gray-50"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 h-9 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold shadow-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activity ? "Update Activity" : "Save Activity"}
                  </div>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
