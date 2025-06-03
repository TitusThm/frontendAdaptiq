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

export function ActivityForm({ open, onOpenChange }) {
  const [formData, setFormData] = useState({
    sport: 'Running',
    distance: '',
    distanceUnit: 'Kilometer',
    duration: '',
    title: '',
    date: '',
    startTime: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(formData);
    onOpenChange(false);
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
                  <SelectItem value="Running">Running</SelectItem>
                  <SelectItem value="Cycling">Cycling</SelectItem>
                  <SelectItem value="Swimming">Swimming</SelectItem>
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
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              className="bg-purple-600 text-white hover:bg-purple-700"
            >
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 