import { useCallback, useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { getTrainingPlans, getActivities } from "../../api/analytics/analytics";
import { XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, LineChart, Line } from "recharts";
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription,CardAction } from "@/components/ui/card";
import { generateTrainingPlanWithAI } from '../../api/trainingsplan/trainingPlan';
import useAnalyticsData from "../../utils/useAnalyticsData";
import { updateTrainingSession } from "../../api/trainingsplan/trainingPlan";
import { useAuth } from '../../contexts/AuthContext';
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
    const [trainingPlanStartDate, setTrainingPlanStartDate] = useState(new Date());
  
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
      trainingPlanStart,
      totalTrainingplanLength
    } = useAnalyticsData(selectedTimeFrame);

    let adaptStatus, adaptMessage, adaptBg, adaptBorder, adaptText;
    if (overallKmDifferenceTillToday > 5) {
      adaptStatus = "ahead";
      adaptMessage = `We have noticed you are ahead of the plan!`;
      adaptBg = "bg-green-50";
      adaptBorder = "border-green-200";
      adaptText = "text-green-700";
    } else if (overallKmDifferenceTillToday < -5) {
      adaptStatus = "behind";
      adaptMessage = `We have noticed you are behind the plan!`;
      adaptBg = "bg-red-50";
      adaptBorder = "border-red-200";
      adaptText = "text-red-700";
    } else {
      adaptStatus = "on track";
      adaptMessage = "We have noticed you are on track!";
      adaptBg = "bg-blue-50";
      adaptBorder = "border-blue-200";
      adaptText = "text-blue-700";
    }

    return (
        <div className="m-5">
            <h1 className="text-3xl font-bold mb-6 text-primary">Training Analytics</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch mb-5">
              <div className="lg:col-span-2 md:col-span-2 col-span-1 h-full">
              <Card className="my-3 shadow-lg h-full flex flex-col">
                <CardHeader>
                  <CardTitle>Training Progress Overview</CardTitle>
                  {/* <CardDescription>See how you have progressed in your training!</CardDescription> */}
                </CardHeader>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mx-2 md:mx-4 lg:mx-6">
                  <SummaryCard title="Total Plan Progress (sessions in %)" value={formatDecimalToPct(overallTrainingPlanProgress)} trainingPlanStart={trainingPlanStart} />
                  <SummaryCard title="Plan Progress until today (by KM)" value={overallPrograssTillToday} trainingPlanStart={trainingPlanStart}/>
                  <SummaryCard title={`${timeFrameLabels[selectedTimeFrame]} Progress`} value={formatDecimalToPct(currentTimeFrameProgress)} trainingPlanStart={trainingPlanStart} />
                </div>
              </Card>
              </div>
              <div className="lg:col-span-1 md:col-span-2 col-span-1 h-full">
                {adaptStatus === "on track" ? (
                  <Card className={`my-3 rounded-lg border-2 h-full flex flex-col transition-all duration-300 ${adaptBg} ${adaptBorder}`}>
                    <CardHeader>
                      <CardTitle className={`flex items-center gap-2 ${adaptText}`}>
                        Adaptiq Recommendation
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className={`text-lg font-semibold ${adaptText} text-center`}>
                        Keep up the good work!
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className={`my-3 rounded-lg border-2 h-full flex flex-col transition-all duration-300 ${adaptBg} ${adaptBorder}`}>
                    <CardHeader>
                      <CardTitle className={`flex items-center gap-2 ${adaptText}`}>
                        Adaptiq Recommendation
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className={`text-lg font-semibold ${adaptText}`}>
                        {adaptMessage}
                      </div>
                      <Card className={`w-full max-w-sm bg-white shadow-md rounded-xl border-3 ${adaptBorder} my-4`}>
                        <CardContent className="flex justify-between items-start">
                          <div className="flex-1 pr-4 border-r border-gray-200">
                            <p className="text-sm text-gray-500 mb-1">Progress Difference</p>
                            <p className={`text-xl font-semibold ${adaptText}`}>{overallKmDifferenceTillToday.toFixed(1)} Km</p>
                          </div>
                          <div className="flex-1 pl-4">
                            <p className="text-sm text-gray-500 mb-1">Recommended Adjustment</p>
                            <p className={`text-xl font-semibold ${adaptText}`}>{formatDecimalToPct(Math.min(1,overallPctDifferenceTillToday))}</p>
                          </div>
                        </CardContent>
                        <div className="border-t border-gray-200" />
                        <CardContent className="flex justify-between items-start">
                          <div className="flex-1 pr-4 border-r border-gray-200">
                            <p className="text-sm text-gray-500 mb-1">Your target pace</p>
                            <p className={`text-xl font-semibold ${adaptText}`}>{userAnswers.targetTime} {formatEventUnit(userAnswers.specialEvent)}</p>
                          </div>
                          <div className="flex-1 pl-4">
                            <p className="text-sm text-gray-500 mb-1">Recommended Training Distance Adjustment</p>
                            {/* adjust pace by half of ratio difference to the training plan*/}
                            <p className={`text-xl font-semibold ${adaptText}`}>{Math.round(getPaceAdjustment(totalTrainingplanLength, overallPctDifferenceTillToday))} Km</p>
                          </div>
                        </CardContent>
                      </Card>
                      <button
                        className={`px-6 my-3 py-2 rounded-md font-medium shadow transition-colors duration-200
                          ${adaptStatus === "ahead"
                            ? "bg-green-600 hover:bg-green-700 text-white"
                            : "bg-red-600 hover:bg-red-700 text-white"
                          }`}
                        onClick={() => {
                          console.log("updating analytics")
                          console.log(trainingSessions)
                          // update the trainingplan update to increase the km of each session by the ratio of increase with [overallPctDifferenceTillToday]
                          updateTrainingPlan(trainingSessions, overallPctDifferenceTillToday);
                          //handleCreatePlanAndGoToDashboard(userAnswers, paceTargetSeconds + getPaceAdjustment(paceTargetSeconds, overallPctDifferenceTillToday, token));
                          // navigate('/dashboard')
                          
                        }}
                      >
                        Adapt Plan
                      </button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Distance Progress Chart</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                  <div>
                    <Select value={selectedTimeFrame} onValueChange={setSelectedTimeFrame}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Week" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">Week</SelectItem>
                        <SelectItem value="30">Month</SelectItem>
                        <SelectItem value="90">3 Months</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="text-sm text-muted-foreground mt-2 md:mt-0">
                    Selected time frame: <span className="font-medium">{timeFrameLabels[selectedTimeFrame]}</span> ({dateList.length} days)
                  </div>
                </div>
                <ChartLineDefault chartData={chartData} />
              </CardContent>
            </Card>
          </div>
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
    // You may want to show all three, or just the main one
    return "n.a.";
  } else {
    return "—";
  }
}

// format a number of seconds to "mm:ss". Also handles negative seoncd numbers correctly
function formatPace(seconds) {
  const isNegative = seconds < 0;
  const absSeconds = Math.abs(seconds);
  const min = Math.floor(absSeconds / 60);
  const sec = Math.round(absSeconds % 60);
  return `${isNegative ? '-' : ''}${min}:${sec.toString().padStart(2, '0')}`;
}

function getPaceAdjustment(pace, diffToPace) {
  let updatedPace; 

  updatedPace = pace * diffToPace * 0.5;
  // do not let the pace below 30 seconds
  updatedPace = Math.max(30, updatedPace);
  // do not let the updatedPace exceed twice the value of the orignial pace
  updatedPace = Math.min(pace, updatedPace)

  return updatedPace;
}


function SummaryCard({ title, value, trainingPlanStart }) {
  // Ensure trainingPlanStart is a Date object
  const planStartDate = trainingPlanStart ? new Date(trainingPlanStart) : null;
  const now = new Date();

  // Only show value if planStartDate is not in the future
  const displayValue =
    planStartDate && planStartDate < now ? value : "Plan hasn't started yet";

  return (
    <Card className="text-center">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{displayValue}</div>
      </CardContent>
    </Card>
  );
}

// chart visualization of progress data
export function ChartLineDefault( {chartData} ) {
    return (
        <ResponsiveContainer width="100%" height={300}>
        <LineChart
        data={chartData}
        margin={{
          left: 12,
          right: 12,
        }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <Tooltip />
        <Line
          dataKey="plannedDistance"
          type="monotone"
          stroke="var(--primary)"
          strokeWidth={2}
          dot={false}
        />
        <Line
          dataKey="actualActivities"
          type="monotone"
          stroke="var(--chart-2)"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
        </ResponsiveContainer>
    );
  }

  const updateTrainingPlan = async (trainingSessions, adjustmentPct) => {
    console.log("updating training plan")
    // Clamp adjustmentPct between 0.5 and 2
    const ratio = Math.max(0.5, Math.min(2, adjustmentPct));
    const token = localStorage.getItem("authToken");

    // Collect promises to wait for all updates
    const updatePromises = [];

    for (let training of trainingSessions) {
      if (
        training.type === "RUNNING" ||
        training.type === "SWIMMING" ||
        training.type === "CYCLING"
      ) {
        // Adjust the distance
        console.log(training);
        const updatedTraining = { ...training, distance: training.distance * ratio };
        console.log(updatedTraining);

        // Push the promise to the array
        updatePromises.push(
          updateTrainingSession(token, training._id, updatedTraining)
        );
      } else {
        console.log("not a distance acitivity")
      }
    }

    // Wait for all updates to finish
    await Promise.all(updatePromises);
  };

  const handleCreatePlanAndGoToDashboard = async (answers, targetPace) => {
    
    // Start plan creation in the background
    try {
      // Prepare training plan data based on the current plan type
      const trainingPlanData = {
        fitnessstatus: answers.fitnessStatus,
        workoutfrequency: answers.workoutFrequency,
        specialevent: answers.specialEvent,
        healthissues: answers.healthIssues,
        today: new Date().toISOString().split('T')[0],
        token: localStorage.getItem("authToken")
      };

      // Only include relevant data based on plan type
      if (answers.specialEvent && answers.specialEvent !== 'none') {
        // Special event plan - include event date and target time
        trainingPlanData.eventdate = answers.eventDate;
        trainingPlanData.targettime = answers.targetTime;
        trainingPlanData.sportstoimprove = "none"; // Not relevant for special events
      } else {
        // General fitness plan - include sports to improve
        trainingPlanData.eventdate = null; // Not relevant for general fitness
        trainingPlanData.sportstoimprove = answers.sportsToImprove;
        trainingPlanData.targettime = "none"; // Not relevant for general fitness
      }

      const response = await generateTrainingPlanWithAI(trainingPlanData);
      
      // At this exact moment, show toast and hide loading screen simultaneously
      showSuccessToastAndHideLoader('Your personalized training plan has been created!');
      
    } catch (error) {
      // At this exact moment, show error toast and hide loading screen simultaneously
      console.log(error)
      // showErrorToastAndHideLoader('Failed to create your training plan. Please try again.');
    }
  };
