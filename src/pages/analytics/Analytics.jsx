import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { getTrainingPlans, getActivities } from "../../api/analytics/analytics";
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, LineChart, Line } from "recharts";

// Helper function
const filterSessionsByDateRange = (sessions, daysBack) => {
  if (!sessions || sessions.length === 0) return [];
  // Sort sessions by date ascending
  const sorted = [...sessions].sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate));
  // Use today as 'now'
  const now = new Date();
  now.setDate(now.getDate() + 7);
  const startDate = new Date(now);
  startDate.setDate(now.getDate() - daysBack + 1);
  return sorted.filter(session => {
    const sessionDate = new Date(session.scheduledDate);
    sessionDate.setHours(0, 0, 0, 0);
    return sessionDate >= startDate && sessionDate <= now;
  });
};

// Chart component
const PlannedDistanceChart = ({ sessions, activities }) => {
  const [range, setRange] = useState("week");

  const getFilteredSessions = () => {
    switch (range) {
      case "week":
        return filterSessionsByDateRange(sessions, 7);
      case "month":
        return filterSessionsByDateRange(sessions, 30);
      case "threeMonths":
        return filterSessionsByDateRange(sessions, 90);
      default:
        return sessions;
    }
  };

  const filteredSessions = getFilteredSessions();

  // Generate all dates in the range
  const now = new Date();
  now.setDate(now.getDate() + 7)
  now.setHours(0, 0, 0, 0);
  let daysBack = 7;
  if (range === "month") daysBack = 30;
  if (range === "threeMonths") daysBack = 90;
  const startDate = new Date(now);
  startDate.setDate(now.getDate() - daysBack + 1);
  const dateList = [];
  for (let d = new Date(startDate); d <= now; d.setDate(d.getDate() + 1)) {
    dateList.push(new Date(d));
  }

  // Helper for activities
  const filterActivitiesByDateRange = (activities, daysBack) => {
    if (!activities || activities.length === 0) return [];
    const now = new Date();
    now.setDate(now.getDate() + 7);
    const startDate = new Date(now);
    startDate.setDate(now.getDate() - daysBack + 1);
    return activities.filter(activity => {
      const activityDate = new Date(activity.startTime);
      activityDate.setHours(0, 0, 0, 0);
      return activityDate >= startDate && activityDate <= now;
    });
  };

  // Filter activities for the selected range
  const filteredActivities = filterActivitiesByDateRange(activities, daysBack);

  // Aggregate actual distances by date
  const actualDistanceByDate = {};
  filteredActivities.forEach(activity => {
    const date = new Date(activity.startTime);
    date.setHours(0, 0, 0, 0);
    const dateStr = date.toLocaleDateString();
    if (!actualDistanceByDate[dateStr]) {
      actualDistanceByDate[dateStr] = 0;
    }
    actualDistanceByDate[dateStr] += activity.distance || 0;
  });

  // Aggregate distances by date
  const distanceByDate = {};
  filteredSessions.forEach(session => {
    const date = new Date(session.scheduledDate);
    date.setHours(0, 0, 0, 0);
    const dateStr = date.toLocaleDateString();
    if (!distanceByDate[dateStr]) {
      distanceByDate[dateStr] = 0;
    }
    distanceByDate[dateStr] += session.distance || 0;
  });

  let cumulativePlanned = 0;
  let cumulativeActual = 0;
  const chartData = dateList.map(date => {
    const dateStr = date.toLocaleDateString();
    cumulativePlanned += distanceByDate[dateStr] || 0;
    cumulativeActual += actualDistanceByDate[dateStr] || 0;
    return {
      date: dateStr,
      planned: cumulativePlanned,
      actual: cumulativeActual,
    };
  });

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-medium">Planned Distance per Day</h3>
        <select
          className="border border-gray-300 rounded px-2 py-1 text-sm"
          value={range}
          onChange={e => setRange(e.target.value)}
        >
          <option value="week">This Week</option>
          <option value="month">Last Month</option>
          <option value="threeMonths">Last 3 Months</option>
        </select>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPlanned" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34d399" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="planned"
            name="Planned Distance"
            stroke="#7c3aed"
            fillOpacity={1}
            fill="url(#colorPlanned)"
          />
          <Area
            type="monotone"
            dataKey="actual"
            name="Actual Distance"
            stroke="#34d399"
            fillOpacity={1}
            fill="url(#colorActual)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default function Analytics() {
  const { user } = useAuth();
  const [trainingPlans, setTrainingPlans] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const [plans, acts] = await Promise.all([
          getTrainingPlans(),
          getActivities()
        ]);
        
        setTrainingPlans(plans);
        setActivities(acts);
        
      } catch (err) {
        setError(err.message);
        console.error("Failed to fetch analytics data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  function isThisWeek(date) {
    const now = new Date();
    const input = new Date(date);
    const firstDayOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const lastDayOfWeek = new Date(firstDayOfWeek);
    lastDayOfWeek.setDate(firstDayOfWeek.getDate() + 6);
    return input >= firstDayOfWeek && input <= lastDayOfWeek;
  }

  const getTotalPlannedDistance = () => {
    let totalPlannedDistance = 0;
    let weeklySessions = [];

    trainingPlans.forEach(plan => {
      plan.trainingSessions.forEach(session => {
        if (isThisWeek(session.scheduledDate)) {
          totalPlannedDistance += session.distance || 0;
          weeklySessions.push({
            ...session,
            planDate: plan.scheduledDate,
            planDescription: plan.description
          });
        }
      });
    });

    return { totalPlannedDistance, weeklySessions };
  };

  const { totalPlannedDistance, weeklySessions } = getTotalPlannedDistance();

  // Returns true if session is completed
  const isSessionCompleted = (session) => {
    return session.completed === true;
  };

  // Get sessions in a date range
  const filterSessionsByDate = (sessions, start, end) => {
    return sessions.filter(session => {
      const date = new Date(session.scheduledDate);
      date.setHours(0, 0, 0, 0);
      return date >= start && date <= end;
    });
  };

  // Flatten all sessions
  const allSessions = trainingPlans.flatMap(plan => plan.trainingSessions);

  // Overall progress
  const totalSessions = allSessions.length;
  const completedSessions = allSessions.filter(isSessionCompleted).length;
  const overallProgress = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

  // Weekly progress
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  const currentWeeklySessions= filterSessionsByDate(allSessions, weekStart, weekEnd);
  const weeklyCompleted = currentWeeklySessions.filter(isSessionCompleted).length;
  const weeklyProgress = currentWeeklySessions.length > 0 ? Math.round((weeklyCompleted / currentWeeklySessions.length) * 100) : 0;

  // Monthly progress
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  monthEnd.setHours(23, 59, 59, 999);

  const monthlySessions = filterSessionsByDate(allSessions, monthStart, monthEnd);
  const monthlyCompleted = monthlySessions.filter(isSessionCompleted).length;
  const monthlyProgress = monthlySessions.length > 0 ? Math.round((monthlyCompleted / monthlySessions.length) * 100) : 0;

  if (loading) {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        <h1 className="text-3xl font-bold mb-6 text-purple-600">Training Analytics</h1>
        <p>Loading training data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        <h1 className="text-3xl font-bold mb-6 text-purple-600">Training Analytics</h1>
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6 text-purple-600">Training Analytics</h1>
      
      {/* User Info */}
      <div className="mb-6 p-4 bg-gray-100 rounded-lg">
        <p className="text-sm text-gray-600">User ID: <span className="font-mono font-bold">{user?.id || user?.sub || 'Not available'}</span></p>
      </div>
      
      <div className="space-y-8">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-purple-600">Overall Training Plan Progress</h2>
            <p className="text-3xl font-bold">{overallProgress}%</p>
            <p className="text-gray-600">{completedSessions} / {totalSessions} sessions completed</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-purple-600">Weekly Progress</h2>
            <p className="text-3xl font-bold">{weeklyProgress}%</p>
            <p className="text-gray-600">{weeklyCompleted} / {weeklySessions.length} sessions completed</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-purple-600">Monthly Progress</h2>
            <p className="text-3xl font-bold">{monthlyProgress}%</p>
            <p className="text-gray-600">{monthlyCompleted} / {monthlySessions.length} sessions completed</p>
          </div>
        </div>

        {/* This Week's Planned Distance Visualization */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4 text-purple-600">This Week's Training Plan</h2>
          
          {weeklySessions.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                <div>
                  <p className="text-lg font-semibold">Total Planned Distance</p>
                  <p className="text-2xl font-bold text-purple-600">{totalPlannedDistance} km</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Sessions</p>
                  <p className="text-lg font-semibold">{weeklySessions.length}</p>
                </div>
              </div>

              <div className="mb-8">
                <h3 className="text-lg font-medium mb-3">Planned Distance per Day</h3>
                <PlannedDistanceChart 
                sessions={trainingPlans.flatMap(plan => plan.trainingSessions)}
                activities={activities}
              />
              </div>


              <div>
                <h3 className="text-lg font-medium mb-3">Training Sessions This Week</h3>
                <div className="space-y-3">
                  {weeklySessions.map((session, index) => (
                    <div key={session._id || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{session.description}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(session.scheduledDate).toLocaleDateString()} • {session.type} • {session.intensity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{session.distance} km</p>
                        <p className="text-sm text-gray-600">{session.duration} min</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">No training sessions planned for this week.</p>
          )}
        </div>

        {/* Raw Data (for debugging) */}
        <div>
          <h3 className="text-lg font-medium mb-2">Training Plans Data</h3>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto max-h-96">
            {JSON.stringify(trainingPlans, null, 2)}
          </pre>
        </div>

        <div>
          <h3 className="text-lg font-medium mb-2">Activities Data</h3>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto max-h-96">
            {JSON.stringify(activities, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
