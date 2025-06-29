import { useEffect, useState } from "react";
import { getTrainingPlans, getActivities } from "../../api/analytics/analytics";

export default function Analytics() {
  const [trainingPlans, setTrainingPlans] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch both training plans and activities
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
      
      <div className="space-y-8">
        {/* Overview Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
        </div>

        {/* Training Plans Data */}
        <div>
          <h3 className="text-lg font-medium mb-2">Training Plans Data</h3>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto max-h-96">
            {JSON.stringify(trainingPlans, null, 2)}
          </pre>
        </div>

        {/* Activities Data */}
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