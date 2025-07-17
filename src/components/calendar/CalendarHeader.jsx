import { Button } from "../ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function CalendarHeader({ date, setDate }) {
  return (
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold">Training Calendar</h2>
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          className="h-10 w-10 rounded-full border-none"
          onClick={() =>
            setDate(
              (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1)
            )
          }
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <span className="text-lg font-medium">
          {date.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </span>
        <Button
          variant="outline"
          size="icon"
          className="h-10 w-10 rounded-full border-none"
          onClick={() =>
            setDate(
              (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1)
            )
          }
        >
          <ChevronRight className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
}
