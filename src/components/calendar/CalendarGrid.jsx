import { Crown, Footprints, Bike, Waves, Layers, Moon } from "lucide-react";
import { formatSessionType } from "../../utils/formatters";

export default function CalendarGrid({ 
  date, 
  setDate, 
  trainingPlans, 
  onSessionClick 
}) {
  const getDateKey = (date) => new Date(date).toLocaleDateString("en-CA");

  const getColorForType = (type, isRaceDay = false) => {
    if (isRaceDay) {
      return "bg-purple-100 text-purple-800 border-2 border-purple-400 shadow-lg";
    }
    switch (type) {
      case "RUNNING":
        return "bg-green-100 text-green-800";
      case "CYCLING":
        return "bg-yellow-100 text-yellow-800";
      case "SWIMMING":
        return "bg-blue-100 text-blue-800";
      case "MULTI_SPORT":
        return "bg-orange-100 text-orange-800";
      case "REST":
        return "bg-gray-100 text-gray-800";
      case "REST_DAY":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  const getIconForType = (type) => {
    switch (type) {
      case "RUNNING":
        return <Footprints className="w-3 h-3" />;
      case "CYCLING":
        return <Bike className="w-3 h-3" />;
      case "SWIMMING":
        return <Waves className="w-3 h-3" />;
      case "MULTI_SPORT":
        return <Layers className="w-3 h-3" />;
      case "REST":
        return <Moon className="w-3 h-3" />;
      default:
        return null;
    }
  };

  return (
    <div className="calendar-wrapper">
      <div>
        <div className="grid grid-cols-7 gap-2 md:gap-4 mb-2 md:mb-4">
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
            <div
              key={day}
              className="text-center font-medium text-gray-500 text-sm md:text-base"
            >
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-2 md:gap-4">
          {Array.from({ length: 42 }, (_, i) => {
            // Get the first day of the current month
            const firstDayOfMonth = new Date(
              date.getFullYear(),
              date.getMonth(),
              1
            );
            // Calculate the day offset to start the calendar grid (Monday = 0)
            const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
            // Calculate the actual date for this grid position
            const d = new Date(
              date.getFullYear(),
              date.getMonth(),
              i - startOffset + 1
            );
            const dateStr = getDateKey(d);
            const isCurrentMonth = d.getMonth() === date.getMonth();
            const isSelected = d.toDateString() === date.toDateString();
            const isToday = d.toDateString() === new Date().toDateString();
            const hasTraining = dateStr in trainingPlans;

            return (
              <div
                key={i}
                className={`
                  h-16 md:h-20 p-1 md:p-2 rounded-lg relative cursor-pointer break-words
                  ${!isCurrentMonth ? "!text-gray-400" : ""} 
                  ${isSelected ? "ring-2 ring-purple-600" : ""}
                  ${isToday ? "ring-2 ring-red-400" : ""}
                  ${
                    hasTraining
                      ? getColorForType(
                          trainingPlans[dateStr].type,
                          trainingPlans[dateStr].isRaceDay
                        )
                      : "hover:bg-gray-50"
                  }
                `}
                onClick={() => {
                  if (hasTraining) {
                    const session = {
                      ...trainingPlans[dateStr],
                      scheduledDate: d.toISOString(),
                    };
                    onSessionClick(session);
                  } else {
                    setDate(new Date(d));
                  }
                }}
              >
                <div className="absolute top-1 md:top-2 left-1 md:left-2 right-1 md:right-2 flex justify-between items-center">
                  <span className="font-medium text-sm md:text-base">
                    {d.getDate()}
                  </span>
                  {hasTraining &&
                    (trainingPlans[dateStr].isRaceDay ? (
                      <Crown className="w-3 h-3 text-purple-600" />
                    ) : (
                      getIconForType(trainingPlans[dateStr].type)
                    ))}
                </div>
                {hasTraining && (
                  <div
                    className={`mt-5 md:mt-6 text-[10px] md:text-sm line-clamp-2 ${
                      trainingPlans[dateStr].isRaceDay ? "font-bold" : ""
                    }`}
                    title={
                      trainingPlans[dateStr].title ||
                      formatSessionType(trainingPlans[dateStr].type)
                    }
                  >
                    {trainingPlans[dateStr].title ||
                      formatSessionType(trainingPlans[dateStr].type)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
} 