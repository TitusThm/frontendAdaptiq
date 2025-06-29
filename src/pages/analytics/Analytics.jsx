import { useEffect, useState } from "react";
import { getTrainingPlans } from "../../api/analytics/analytics";

export default function Analytics() {
  const [trainingPlans, setTrainingPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const plans = await getTrainingPlans();
        console.log(plans);
        setTrainingPlans(plans);
      } catch (err) {
        setError(err.message);
        console.error("Failed to fetch training plans:", err);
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
        <p>Loading training plans...</p>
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
      
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold mb-4">Training Plans Overview</h2>
          <p>Total training plans: {trainingPlans.length}</p>
        </div>

        {/* Display training plans data */}
        <div>
          <h3 className="text-lg font-medium mb-2">Training Plans Data</h3>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto max-h-96">
            {JSON.stringify(trainingPlans, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}