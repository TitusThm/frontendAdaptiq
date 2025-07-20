import { useCallback, useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { getTrainingPlans, getActivities } from "../../api/analytics/analytics";
import { XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, LineChart, Line, Legend } from "recharts";
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription,CardAction } from "@/components/ui/card";
import { generateTrainingPlanWithAI } from '../../api/trainingsplan/trainingPlan';
import useAnalyticsData from "../../utils/useAnalyticsData";
import { updateTrainingSession } from "../../api/trainingsplan/trainingPlan";
import { useAuth } from '../../contexts/AuthContext';
import { toast } from "sonner";
import { getUser } from "../../api/user/user";
import { isPremiumUser } from "../../utils/premiumHelper";
import PremiumModal from "../../components/shared/PremiumModal";
import { updateTrainingPlanDB } from "../../api/trainingsplan/trainingPlan";
import { TrendingUp, Target, Calendar, Activity, CheckSquare, Ruler } from "lucide-react";
import { getDistanceActivitiesAndManuallyChecked,  getTotalDistanceOfSessions} from "../../utils/useAnalyticsData";
import { toDateOnly } from "@/utils/formatters";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"

// Analytics: Dashboard for visualizing training plan progress and activity completion.
// Shows summary cards and a progress chart for selected time frames.
export default function Analytics() {
    const [selectedTimeFrame, setSelectedTimeFrame] = useState("7");
    const [selectedSport, setSelectedSport] = useState("ALL"); // NEW: sport filter state
    const [trainingPlanStartDate, setTrainingPlanStartDate] = useState(new Date());
    const [userData, setUserData] = useState(null);
    const [showPremiumModal, setShowPremiumModal] = useState(false);
    const [planUpdateDate, setPlanUpdateDate] = useState(new Date());
    
    const navigate = useNavigate();
    const { token, user } = useAuth();
    
    // Check if user is premium
    const isPremium = isPremiumUser(userData);
    
    // Fetch user data to check subscription status
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const data = await getUser();
                setUserData(data);
                // Show premium modal immediately if not premium
                if (!isPremiumUser(data)) {
                    setShowPremiumModal(true);
                }
            } catch (error) {
                console.error("Error fetching user data:", error);
                setUserData(null);
            }
        };
        
        if (user && token) {
            fetchUserData();
        }
    }, [user, token]);
    
    // Premium modal handlers
    const handlePremiumModalClose = () => {
        setShowPremiumModal(false);
        navigate("/dashboard");
    };
    
    const handlePremiumUpgrade = () => {
        setShowPremiumModal(false);
        navigate("/premium");
    };
  
    // The hook handles all fetching and state internally
    const {
      trainingPlans,
      activities,
      trainingSessions,
      totalDistance,
      dateList,
      chartData,
      overallTrainingPlanProgress,
      currentTimeFrameProgress,
      overallPrograssTillToday,
      overallPctDifferenceTillToday,
      overallKmDifferenceTillToday,
      userAnswers,
      paceTargetSeconds,
      totalTrainingplanLength,
      analyticsStartDate
    } = useAnalyticsData(selectedTimeFrame, planUpdateDate);

    console.log(analyticsStartDate);
    const getFilteredChartData = () => {
        let cummulativePlannedDistance = 0;
        let cummulativeActivityDistance = 0;
        return dateList.map(date => {
          let endDate = new Date(date);
          endDate.setDate(endDate.getDate() + 1);
          // Filter sessions/activities by sport and date
          const planned = selectedSport === "ALL"
            ? trainingSessions.filter(
                s => new Date(s.scheduledDate) >= date && new Date(s.scheduledDate) < endDate
              )
            : trainingSessions.filter(
                s => s.type === selectedSport && new Date(s.scheduledDate) >= date && new Date(s.scheduledDate) < endDate
              );
          const acts = selectedSport === "ALL"
            ? activities.filter(
                a => new Date(a.endTime) >= date && new Date(a.endTime) < endDate
              )
            : activities.filter(
                a => (a.type === selectedSport || a.sportType === selectedSport) && new Date(a.endTime) >= date && new Date(a.endTime) < endDate
              );
          cummulativePlannedDistance += getTotalDistanceOfSessions(planned);
          cummulativeActivityDistance += getDistanceActivitiesAndManuallyChecked(acts, planned);
          return {
            date: date.toLocaleDateString("de-DE"),
            plannedDistance: cummulativePlannedDistance,
            actualActivities: cummulativeActivityDistance
          };
        });
      };
    const filteredChartData = getFilteredChartData();


    // Format event name for display
    const formatEventName = (eventType) => {
      if (!eventType) return "your goal";
      const formatted = eventType.replace(/([A-Z])/g, ' $1').trim();
      return formatted.charAt(0).toUpperCase() + formatted.slice(1).toLowerCase();
    };

    const goalText = userAnswers?.specialEvent ? formatEventName(userAnswers.specialEvent) : "your goal";

    let adaptStatus, adaptMessage, adaptIcon;
    if (overallKmDifferenceTillToday > 5) {
      adaptStatus = "ahead";
      adaptMessage = `We have noticed you are ahead of the plan to reach your ${goalText} goal!`;
      adaptIcon = <TrendingUp className="h-5 w-5" />;
    } else if (overallKmDifferenceTillToday < -5) {
      adaptStatus = "behind";
      adaptMessage = `We have noticed you are behind the plan to reach your ${goalText} goal!`;
      adaptIcon = <Target className="h-5 w-5" />;
    } else {
      adaptStatus = "on track";
      adaptMessage = `We have noticed you are on track to reach your ${goalText} goal!`;
      adaptIcon = <Activity className="h-5 w-5" />;
    }

    return (
        <>
            {/* Premium Modal */}
            <PremiumModal
                isOpen={showPremiumModal}
                onClose={handlePremiumModalClose}
                trigger="analytics"
                input=""
            />
            
            {/* Main content with conditional blur */}
            <div className={`container mx-auto p-4 sm:p-6 max-w-7xl pb-16 sm:pb-12 space-y-6 ${!isPremium ? 'filter blur-sm pointer-events-none' : ''}`}>
                <h1 className="text-4xl font-bold text-purple-600">Training Analytics</h1>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Progress Overview - Takes up 2 columns */}
                    <div className="lg:col-span-2">
                        <Card className="shadow-lg border-0 bg-gradient-to-br from-white to-purple-50/30 h-full">
                            <CardHeader className="pb-4">
                                <CardTitle className="text-xl text-foreground">
                                    Training Progress Overview
                                </CardTitle>
                                <CardDescription className="text-muted-foreground">
                                    Track your training milestones and achievements
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <SummaryCard 
                                        title="Total Plan Progress" 
                                        subtitle="sessions completed"
                                        value={formatDecimalToPct(overallTrainingPlanProgress)}     
                                        icon={<CheckSquare className="h-4 w-4" />}
                                        alwaysShowValue={true}
                                    />
                                    <SummaryCard 
                                        title="Progress by Distance" 
                                        subtitle="distance covered vs planned since plan started"
                                        value={formatDecimalToPct(overallPrograssTillToday)} 
                                        analyticsStartDate={analyticsStartDate}
                                        icon={<Ruler className="h-4 w-4" />}
                                    />
                                    <SummaryCard 
                                        title={`Recent ${timeFrameLabels[selectedTimeFrame]} Progress`}
                                        subtitle={`distance covered vs planned this ${timeFrameLabels[selectedTimeFrame].toLowerCase()}`}
                                        value={formatDecimalToPct(currentTimeFrameProgress)} 
                                        analyticsStartDate={analyticsStartDate}
                                        icon={<Calendar className="h-4 w-4" />}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                    
                    {/* ADAPTIQ Recommendation */}
                    <div className="lg:col-span-1">
                        <Card className="text-white bg-gradient-to-br from-purple-400 via-purple-600 to-purple-900 shadow-lg border-0 relative overflow-visible h-full">
                            <CardContent className="pt-6 relative overflow-visible">
                                {/* Background pattern with multiple circles */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/8 rounded-full -translate-y-16 translate-x-16"></div>
                                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
                                <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-purple-400/20 rounded-full -translate-y-8"></div>
                                <div className="absolute bottom-2 right-1/4 w-12 h-12 bg-white/6 rounded-full"></div>
                                
                                <div className="relative z-10">
                                    <div className="flex items-center gap-2 mb-2">
                                        {adaptIcon}
                                        <h3 className="text-xl font-semibold">ADAPTIQ Recommendation</h3>
                                    </div>
                                    <p className="mb-3">{adaptMessage}</p>
                                    
                                    {adaptStatus !== "on track" && (
                                        <>
                                            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 mb-4">
                                                <div className="grid grid-cols-2 gap-4 mb-4">
                                                    <div className="text-center">
                                                        <p className="text-xs text-white/70 mb-1">Distance Gap</p>
                                                        <p className="text-xs text-white/70 mb-1">(Total Planned vs Actual)</p>
                                                        <p className="text-lg font-bold text-white">
                                                            {overallKmDifferenceTillToday > 0 ? '+' : ''}{overallKmDifferenceTillToday.toFixed(1)} km
                                                        </p>
                                                    </div>
                                                    <div className="text-center">
                                                        <p className="text-xs text-white/70 mb-1">Recommended</p>
                                                        <p className="text-xs text-white/70 mb-1">Adjustment</p>
                                                        <p className="text-lg font-bold text-white">
                                                            {formatDecimalToPct(Math.min(1,overallPctDifferenceTillToday))}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-center border-t border-white/20 pt-3">
                                                    <p className="text-xs text-white/70 mb-1">Your target</p>
                                                    <p className="text-sm font-semibold text-white">
                                                        {userAnswers.targetTime} {formatEventUnit(userAnswers.specialEvent)}
                                                    </p>
                                                </div>
                                            </div>
                                            
                                            <button
                                                className="w-full bg-white text-purple-600 hover:bg-gray-100 px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                                                onClick={() => {
                                                    console.log("updating analytics")
                                                    console.log(trainingSessions)
                                                    updateTrainingPlan(trainingSessions, overallPctDifferenceTillToday, setPlanUpdateDate);
                                                }}
                                            >
                                                Adapt Plan
                                            </button>
                                        </>
                                    )}
                                    
                                    {adaptStatus === "on track" && (
                                        <p className="text-white/90">You're perfectly on track with your training plan. Keep up the excellent work!</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
                {/* test change */}
                {/* Distance Progress Chart */}
                <Card className="shadow-lg border-0 bg-gradient-to-br from-white to-slate-50/30">
                    <CardHeader>
                        <CardTitle className="text-xl text-foreground">
                            Distance Progress Chart
                        </CardTitle>
                        <CardDescription className="text-muted-foreground">
                            Compare your cummulative planned vs actual training distances over time
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                            <Select value={selectedTimeFrame} onValueChange={setSelectedTimeFrame}>
                                <SelectTrigger className="w-[180px] border-purple-200 focus:ring-purple-500">
                                    <SelectValue placeholder="Week" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="7">Week</SelectItem>
                                    <SelectItem value="30">Month</SelectItem>
                                    <SelectItem value="90">3 Months</SelectItem>
                                </SelectContent>
                            </Select>
                            {/* Sport filter dropdown */}
                            <Select value={selectedSport} onValueChange={setSelectedSport}>
                                <SelectTrigger className="w-[180px] border-purple-200 focus:ring-purple-500">
                                    <SelectValue placeholder="Sport" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Sports</SelectItem>
                                    <SelectItem value="RUNNING">Running</SelectItem>
                                    <SelectItem value="SWIMMING">Swimming</SelectItem>
                                    <SelectItem value="CYCLING">Cycling</SelectItem>
                                    <SelectItem value="MULTI_SPORT">Multisport</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <ChartLineDefault chartData={filteredChartData} />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

const timeFrameLabels = {
  "7": "Week",
  "30": "Month",
  "90": "3 Months"
};

// Formats a decimal (e.g., 0.75) as a percentage string (e.g., "75.0%")
function formatDecimalToPct(num) {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1
  }).format(num);
}

function formatEventUnit(eventType) {
    if (!eventType) {
    return "—";
  }
    else if (eventType === "marathon" || eventType === "half marathon") {
    // min/km
    return "min/km"
  } else if (eventType === "swimming Event") {
    // min/100m
    return "min/100m"
  } else if (eventType === "cycling Event") {
    // km/h
    return "km/h";
  } else if (eventType === "triathlon") {
    // Show total time target for triathlon
    return "total time";
  } else {
    return "—";
  }
}


function SummaryCard({ title, subtitle, value, analyticsStartDate, icon, alwaysShowValue }) {

    // Ensure analyticsStartDate is a Date object
    analyticsStartDate = analyticsStartDate ? new Date(analyticsStartDate) : null;

    analyticsStartDate = analyticsStartDate ? toDateOnly(new Date(analyticsStartDate)) : null;
    const now = toDateOnly(new Date());

    // Only show value if analytics startdate is not in the future, unless alwaysShowValue is true
    const displayValue =
        alwaysShowValue || (analyticsStartDate && analyticsStartDate < now)
        ? value
        : "Up to date";

    return (
    <Card className="text-center bg-white/60 backdrop-blur-sm border-purple-100 hover:shadow-md transition-all duration-200">
      <CardContent className="p-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="text-purple-600">{icon}</div>
          <div className="text-sm font-medium text-foreground">{title}</div>
        </div>
        <div className="text-2xl font-bold text-purple-600 mb-1">{displayValue}</div>
        <div className="text-xs text-muted-foreground">{subtitle}</div>
      </CardContent>
    </Card>
  );
}

// chart visualization of progress data
export function ChartLineDefault( {chartData} ) {
    return (
        <div className="bg-white/50 backdrop-blur-sm rounded-lg p-4 border border-purple-100">
            <ResponsiveContainer width="100%" height={300}>
                <LineChart
                    data={chartData}
                    margin={{
                        left: 12,
                        right: 12,
                    }}
                >
                    <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
                    <XAxis
                        dataKey="date"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        fontSize={12}
                        tick={{ fill: '#64748b' }}
                    />
                    <YAxis
                        tickLine={false}
                        axisLine={false}
                        fontSize={12}
                        tick={{ fill: '#64748b' }}
                    />
                    <Tooltip 
                        contentStyle={{ 
                            backgroundColor: 'white', 
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                        }}
                        formatter={(value, name) => [
                            `${Number(value).toFixed(1)} km`,
                            name === 'plannedDistance' ? 'Planned Distance' : 
                            name === 'actualActivities' ? 'Actual Distance' : name
                        ]}
                        labelFormatter={(label) => `Date: ${label}`}
                    />
                    <Legend 
                        wrapperStyle={{ paddingTop: '20px' }}
                        iconType="line"
                    />
                    <Line
                        dataKey="plannedDistance"
                        type="monotone"
                        stroke="#9333ea"
                        strokeWidth={3}
                        dot={{ fill: '#9333ea', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, stroke: '#9333ea', strokeWidth: 2 }}
                        name="Planned Distance"
                    />
                    <Line
                        dataKey="actualActivities"
                        type="monotone"
                        stroke="#06b6d4"
                        strokeWidth={3}
                        dot={{ fill: '#06b6d4', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, stroke: '#06b6d4', strokeWidth: 2 }}
                        name="Actual Distance"
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
  }

  const updateTrainingPlan = async (trainingSessions, adjustmentPct, setPlanUpdateDate) => {
    console.log("updating training plan")


    // Clamp adjustmentPct between -0.5 and 2
    const ratio = 1 + Math.max(-0.5, Math.min(2, adjustmentPct));
    const token = localStorage.getItem("authToken");

    // 1. update the updatedAtDate of the overarching training plan
    const updateDate = new Date().toISOString();
    updateTrainingPlanDB(token, {'updatedAtDate' :  updateDate});
    setPlanUpdateDate(updateDate);

    // Collect promises to wait for all updates
    const updatePromises = [];

    // 2. update training session distances in the database
    const now = new Date();
    for (let training of trainingSessions) {
      // update only sessions in the future
      const scheduledDate = new Date(training.scheduledDate)
      if (scheduledDate> now) {
        if (
          training.type === "RUNNING" ||
          training.type === "SWIMMING" ||
          training.type === "CYCLING"
        ) {
          // Adjust the distance
          const newDistance = training.distance * ratio;
          // create copy before changing the training object
          const updatedTraining = {
            ...training,
            distance: Math.round(newDistance * 10) / 10,
            updateAtDate: new Date()
          };

          // Push the promise to the array
          updatePromises.push(
            updateTrainingSession(token, training._id, updatedTraining)
          );
        } else {
          console.log("not a distance acitivity")
        }
      }
      }
    // Wait for all updates to finish
    await Promise.all(updatePromises);
    toast.message("Successfully updated distances of future sessions!");
  };
