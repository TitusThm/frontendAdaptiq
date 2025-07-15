export default function CircleProgress({
  sport,
  actual,
  goal,
  color,
  icon: Icon,
}) {
  const percentage = goal > 0 ? Math.min((actual / goal) * 100, 100) : 0;
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200">
      <div className="relative mb-4">
        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-gray-200"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            className={color}
            style={{
              transition: "stroke-dashoffset 0.5s ease-in-out",
            }}
          />
        </svg>
        {/* Icon and percentage in center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {Icon && (
            <Icon
              className={`w-8 h-8 mb-1 ${color.replace("text-", "text-")}`}
            />
          )}
          <span className="text-lg font-bold text-gray-800">
            {Math.round(percentage)}%
          </span>
        </div>
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-gray-800 mb-1">{sport}</h3>
        <p className="text-sm text-gray-600">
          {actual.toFixed(1)} / {goal} km
        </p>
        <p className="text-xs text-gray-500 mt-1">This week</p>
      </div>
    </div>
  );
}
