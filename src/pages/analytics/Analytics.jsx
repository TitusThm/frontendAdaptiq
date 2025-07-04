import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { getTrainingPlans, getActivities } from "../../api/analytics/analytics";
import { getUser } from "../../api/user/user";
import { isPremiumUser, PREMIUM_FEATURES } from "../../utils/premiumHelper";
import { Crown, Lock } from "lucide-react";
import { Button } from "../../components/ui/button";
import { formatSessionType, formatIntensity } from "../../utils/formatters";

export default function Analytics() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trainingPlans, setTrainingPlans] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userData, setUserData] = useState(null);

  // Check if user is premium
  const isPremium = isPremiumUser(userData);

  // Fetch user data to check subscription status
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const data = await getUser();
        setUserData(data);
      } catch (error) {
        console.error('Failed to fetch user data:', error);
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user]);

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
    <div className="container mx-auto p-6 max-w-4xl relative">
      {/* Premium overlay for non-premium users - positioned outside blur container */}
      {!isPremium && (
        <div className="absolute top-20 left-0 right-0 z-10 flex justify-center">
          <div className="bg-white rounded-xl shadow-xl p-8 max-w-md mx-4 text-center border border-purple-200">
            <div className="flex justify-center mb-4">
              <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-full p-4">
                <Crown className="w-8 h-8 text-white" />
              </div>
            </div>
            <h3 className="text-2xl font-bold mb-4 text-gray-800">Premium Analytics</h3>
            <p className="text-gray-600 mb-6">
              Get detailed insights into your training progress, performance metrics, and personalized analytics.
              Unlock comprehensive data visualization and advanced statistics with Premium!
            </p>
            <div className="flex gap-3 justify-center">
              <Button 
                variant="outline" 
                onClick={() => navigate('/dashboard')}
                className="px-6"
              >
                Back to Dashboard
              </Button>
              <Button 
                onClick={() => navigate('/premium')}
                className="bg-purple-600 hover:bg-purple-700 px-6"
              >
                <Crown className="w-4 h-4 mr-2" />
                Upgrade to Premium
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Blur container that includes heading and content */}
      <div className={!isPremium ? "blur-[8px] pointer-events-none" : ""}>
        <h1 className="text-3xl font-bold mb-6 text-purple-600 flex items-center gap-2">
          Training Analytics
        </h1>
        
        {/* Content area */}
        <div>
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

                <div>
                  <h3 className="text-lg font-medium mb-3">Training Sessions This Week</h3>
                  <div className="space-y-3">
                    {weeklySessions.map((session, index) => (
                      <div key={session._id || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{session.description}</p>
                          <p className="text-sm text-gray-600">
                            {new Date(session.scheduledDate).toLocaleDateString()} • {formatSessionType(session.type)} • {formatIntensity(session.intensity)}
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
          {/* Close space-y-8 container */}
        </div>
        {/* Close blur container */}
      </div>
    </div>
  );
}