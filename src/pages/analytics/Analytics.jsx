import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { getTrainingPlans, getActivities } from "../../api/analytics/analytics";
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";

// Helper function
const filterSessionsByDateRange = (sessions, daysBack) => {
  const now = new Date(sessions[sessions.length - 1].scheduledDate);
  const startDate = new Date(now); // clone the date
  startDate.setDate(now.getDate() - daysBack);
  return sessions.filter(session => {
    const sessionDate = new Date(session.scheduledDate);

    return sessionDate >= startDate && sessionDate <= now;
  });
};

// Chart component
const PlannedDistanceChart = ({ sessions }) => {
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

  
  const chartData = filteredSessions.map(session => ({
    date: new Date(session.scheduledDate).toLocaleDateString(),
    distance: session.distance || 0
  }));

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
            <linearGradient id="colorDistance" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" />
          <YAxis />
          <CartesianGrid strokeDasharray="3 3" />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="distance"
            stroke="#7c3aed"
            fillOpacity={1}
            fill="url(#colorDistance)"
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

  // Calculate planned distance for this week
  const getTotalPlannedDistance = () => {

    let totalPlannedDistance = 0;
    let weeklySessions = [];

    trainingPlans.forEach(plan => {
      const planDate = new Date(plan.scheduledDate);
      
      // Check if this plan is for this week
        plan.trainingSessions.forEach(session => {
          const sessionDate = new Date(session.scheduledDate);

            totalPlannedDistance += session.distance || 0;
            weeklySessions.push({
              ...session,
              planDate: plan.scheduledDate,
              planDescription: plan.description
            });
          
        });
    });

    return { totalPlannedDistance, weeklySessions };
  };

  const { totalPlannedDistance, weeklySessions } = getTotalPlannedDistance();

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
            <h2 className="text-xl font-semibold mb-4 text-purple-600">Training Plans</h2>
            <p className="text-3xl font-bold">{trainingPlans.length}</p>
            <p className="text-gray-600">Total plans</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-purple-600">Activities</h2>
            <p className="text-3xl font-bold">{activities.length}</p>
            <p className="text-gray-600">Total activities</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-purple-600">Total Planned Distance</h2>
            <p className="text-3xl font-bold">{totalPlannedDistance} km</p>
            <p className="text-gray-600">Planned distance</p>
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
                <h3 className="text-lg font-medium mb-3">Planned Distance per Day (This Week)</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PlannedDistanceChart sessions={weeklySessions} />
                </ResponsiveContainer>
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