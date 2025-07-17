import { useCallback, useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { getTrainingPlans, getActivities } from "../../api/analytics/analytics";
import { XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, LineChart, Line } from "recharts";
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription,CardAction } from "@/components/ui/card";
import { generateTrainingPlanWithAI } from '../../api/trainingsplan/trainingPlan';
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

    const { token, user } = useAuth();
    const [trainingPlans, setTrainingPlans] = useState([]);
    const [activities, setActivities] = useState([]);
    const [trainingSessions, setTrainingSessions] = useState([]);
    const [totalDistance, setTotalDistance] = useState(0);
    const [selectedTimeFrame, setSelectedTimeFrame] = useState("7");
    const [dateList, setDateList] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [overallTrainingPlanProgress, setOverallTrainingPlanProgress] = useState(0);
    const [currentTimeFrameProgress, setCurrentTimeFrameProgress] = useState(0);
    const [overallPrograssTillToday, setOverallPrograssTillToday] = useState(0);
    const [overallPctDifferenceTillToday, setOverallPctDifferenceTillToday] = useState(0);
    const [overallKmDifferenceTillToday, setOverallKmDifferenceTillToday] = useState(0);
    const [userAnswers, setUserAnswers] = useState([]);
    const [paceTargetSeconds, setPaceTarget] = useState("");
    
    const navigate = useNavigate();


    useEffect(() =>{
        const fetchData = async () => {
            // Overview:
            // 1. Fetch training plans and set state
            // 2. Fetch activities and set state
            // 3. Calculate overall training plan progress (by completed sessions)
            // 4. Calculate progress for the selected time frame
            // 5. Prepare data for the progress chart

            // 1. get training sessions and set them in the state variable
            const result =  await getTrainingPlans();
            setTrainingPlans(result);
            // get amount of sessions in first training plan
            const sessions = result[0].trainingSessions;
            console.log("planned sessions");
            console.log(sessions);
            setTrainingSessions(sessions);

            // 2. get activities and set them to the state variable
            const activities = await getActivities();
            console.log(activities);
            console.log(activities);


            //get overall training plan progress from the amount of complete training sessions
            // 1. by amount of completed sessions
            const completedTrainings = getTrainingSessionsOnCompletion(sessions, true);
            const allTrainings = getTrainingSessionsOnCompletion(sessions, null);
            const progress = completedTrainings.length / allTrainings.length
            const progress_pct = formatDecimalToPct(progress)
            setOverallTrainingPlanProgress(progress_pct);

            // 2. By activity kilometers compared to the planned kilometers
            const { completionPctUntilToday, absoluteDifferenceToPlan, completionDiffUntilTodayPct } = getTrainingProgressUntilNow(allTrainings, activities);
            console.log(`overall completion ${completionPctUntilToday} km diff: ${absoluteDifferenceToPlan}`)
            setOverallPrograssTillToday(completionPctUntilToday);
            setOverallKmDifferenceTillToday(absoluteDifferenceToPlan);
            setOverallPctDifferenceTillToday(completionDiffUntilTodayPct);


            // get the current date range based on the selection of the dropdown
            let endDate = toDateOnly(new Date());
            endDate.setDate(endDate.getDate());

            let startDate = new Date(endDate);
            startDate.setDate(endDate.getDate() - Number(selectedTimeFrame));
            startDate = toDateOnly(startDate);
            // filter sessions for the last x days
            const filteredSessions = filterTrainingSessions(sessions, startDate, endDate);

            let totalDistance = getTotalDistanceOfSessions(filteredSessions);
            setTotalDistance(totalDistance);

            let dateRange = getDateRange(startDate, endDate)
            setDateList(dateRange);


            // Filter and get distance of activites
            const filteredActivities = filterActivities(activities, startDate, endDate);
            // get total distance of all ht efiltered activities
            let totalActivityDistance = getDistanceActivitiesAndManuallyChecked(filteredActivities, completedTrainings);

            getDistanceActivitiesAndManuallyChecked(filteredActivities, completedTrainings)
            
            let cummulativePlannedDistance = 0;
            let cummulativeActivityDistance = 0;
            let chartData = dateRange.map(date => {
                let endDate = new Date(date);
                endDate.setDate(endDate.getDate() + 1);
                // use filtered sessions to optimize search space and thus runtime at bit. (searching only in pre-filtered not in entire sesion data)
                const currentPlannedSessions =filterTrainingSessions(filteredSessions, date, endDate);
                cummulativePlannedDistance += getTotalDistanceOfSessions(currentPlannedSessions);
                const currentActivitties = filterActivities(filteredActivities, date, endDate);
                cummulativeActivityDistance += getDistanceActivitiesAndManuallyChecked(currentActivitties, currentPlannedSessions);
                return {
                    date: date.toLocaleDateString("de-DE"),
                    plannedDistance: cummulativePlannedDistance,
                    actualActivities: cummulativeActivityDistance
                }
              });
            setChartData(chartData);

            // calculate the ratio of planned and actual progress (in terms of km) capped at 100%
            const currentTimeFrameProgress = Math.min(totalActivityDistance / totalDistance, 1);
            setCurrentTimeFrameProgress(currentTimeFrameProgress);


            let answers = await fetchUserAnswers();
            let answerData = getDataFromAnswers(answers);
            setUserAnswers(answerData);
            let paceTarget = answerData.targetTime;
            let paceTargetSeconds = convertStringToSeconds(paceTarget);
            setPaceTarget(paceTargetSeconds);
            
            console.log("ansers");
            console.log(answers);
        }
        fetchData();
    }, [selectedTimeFrame])

    let adaptStatus, adaptMessage, adaptBg, adaptBorder, adaptText, adaptIcon;
    if (overallKmDifferenceTillToday > 5) {
      adaptStatus = "ahead";
      adaptMessage = `We have noticed you are ahead of the plan!`;
      adaptBg = "bg-green-50";
      adaptBorder = "border-green-200";
      adaptText = "text-green-700";
      adaptIcon = "⬆️"; // or use a suitable icon
    } else if (overallKmDifferenceTillToday < -5) {
      adaptStatus = "behind";
      adaptMessage = `We have noticed you are behind the plan!`;
      adaptBg = "bg-red-50";
      adaptBorder = "border-red-200";
      adaptText = "text-red-700";
      adaptIcon = "⬇️"; // or use a suitable icon
    } else {
      adaptStatus = "on track";
      adaptMessage = "We have noticed you are on track!";
      adaptBg = "bg-blue-50";
      adaptBorder = "border-blue-200";
      adaptText = "text-blue-700";
      adaptIcon = "✅"; // or use a suitable icon
    }

    return (
        <div className="m-5">
            <h1 className="text-3xl font-bold mb-6 text-primary">Training Analytics</h1>
            <div className="grid grid-cols-3 gap-4 items-strech">
              <div className="col-span-2">
              <Card className="my-3 shadow-lg">
                <CardHeader>
                  <CardTitle>Training Progress Overview</CardTitle>
                  {/* <CardDescription>See how you have progressed in your training!</CardDescription> */}
                </CardHeader>
                <div className="grid grid-cols-3 gap-4 mx-6">
                  <SummaryCard title="Total Plan Progress (sessions in %)" value={overallTrainingPlanProgress} />
                  <SummaryCard title="Plan Progress until today (by KM)" value={overallPrograssTillToday} />
                  <SummaryCard title={`${timeFrameLabels[selectedTimeFrame]} Progress`} value={formatDecimalToPct(currentTimeFrameProgress)} />
                </div>
              </Card>
              </div>
              <div className="col-span-1 h-full w-full self-stretch">
                {adaptStatus === "on track" ? (
                  <Card className={`my-3 rounded-lg border-2 ${adaptBg} ${adaptBorder} transition-all duration-300 flex flex-col items-center justify-center`}>
                    <CardHeader>
                      <CardTitle className={`flex items-center gap-2 ${adaptText}`}>
                        {adaptIcon} Adaptiq Recommendation
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className={`text-lg font-semibold ${adaptText} text-center`}>
                        Keep up the good work!
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className={`my-3 rounded-lg border-2 ${adaptBg} ${adaptBorder} transition-all duration-300`}>
                    <CardHeader>
                      <CardTitle className={`flex items-center gap-2 ${adaptText}`}>
                        {adaptIcon} Adaptiq Recommendation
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
                            <p className={`text-xl font-semibold ${adaptText}`}>{overallKmDifferenceTillToday} Km</p>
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
                            <p className={`text-xl font-semibold ${adaptText}`}>{formatPace(paceTargetSeconds)} min/Km</p>
                          </div>
                          <div className="flex-1 pl-4">
                            <p className="text-sm text-gray-500 mb-1">Recommended Pace Adjustment</p>
                            {/* adjust pace by half of ratio difference to the training plan*/}
                            <p className={`text-xl font-semibold ${adaptText}`}>{formatPace(getPaceAdjustment(paceTargetSeconds, overallPctDifferenceTillToday))}</p>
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
                          handleCreatePlanAndGoToDashboard(userAnswers, paceTargetSeconds + getPaceAdjustment(paceTargetSeconds, overallPctDifferenceTillToday, token));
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

// Returns all training sessions within the given date range
const filterTrainingSessions = (trainingSessions, startDate, endDate) => {
    // filter the session by the date range
    let filteredSessions = [];
    for (const session of trainingSessions) {
        let sessionDate = new Date(session.scheduledDate);
        sessionDate = toDateOnly(sessionDate);
        if ((startDate <= sessionDate) && (sessionDate < endDate)) {
            filteredSessions.push(session)
        }
    }
    return filteredSessions;
}

// Returns all activities within the given date range
const filterActivities = (activities, startDate, endDate) => {
    // filter the session by the date range
    let filteredActivities = [];
    for (const actitivty of activities) {
        let activityDate = new Date(actitivty.endTime);
        activityDate = toDateOnly(activityDate);
        if ((startDate <= activityDate) && (activityDate < endDate)) {
            filteredActivities.push(actitivty)
        }
    }
    return filteredActivities;
}

// Helper function to generate date range array
function getDateRange(startDate, endDate) {
    let dateRange = [];
    for (let d = new Date(startDate); d < endDate; d.setDate(d.getDate() + 1)) {
        dateRange.push(new Date(d));
    }
    return dateRange;
}

function getTrainingProgressUntilNow(plannedSessions, activities) {
  // Overview:
  // 1. Find the earliest planned session date
  // 2. Set end date to today (+7 days for testing)
  // 3. Filter planned sessions and activities within the date range
  // 4. Calculate total planned and actual kilometers
  // 5. Calculate completion percentage and absolute difference
  // 6. Return results as an object

  if (!plannedSessions || plannedSessions.length === 0) return [];

  // Find the earliest session date
  let startDate = toDateOnly(new Date(plannedSessions[0].scheduledDate));
  for (let session of plannedSessions) {
    const currentDate = toDateOnly(new Date(session.scheduledDate));
    if (currentDate < startDate) {
      startDate = currentDate;
    }
  }

  // Set endDate to today
  let endDate = toDateOnly(new Date());
  endDate.setDate(endDate.getDate()); 

  // get planned sessions in this time frame
  const filteredTrainings = filterTrainingSessions(plannedSessions, startDate, endDate);
  const trainingKM = getTotalDistanceOfSessions(filteredTrainings);

  // get acutal activities in this time frame
  const filteredActivities = filterActivities(activities, startDate, endDate);
  const activityKM = getDistanceActivitiesAndManuallyChecked(filteredActivities, filteredTrainings);

  // set calculate metrics
  const completion_pct = formatDecimalToPct(activityKM / trainingKM);
  const completion_diff_pct = (activityKM / trainingKM - 1)
  const abs_diff_activity_training_km = activityKM - trainingKM;
  return {
    completionPctUntilToday: completion_pct,
    absoluteDifferenceToPlan: abs_diff_activity_training_km,
    completionDiffUntilTodayPct: completion_diff_pct
  };
}

// Formats a decimal (e.g., 0.75) as a percentage string (e.g., "75.0%")
function formatDecimalToPct(num) {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1
  }).format(num);
}

// Strips the time of day of the date object
function toDateOnly(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

// gets the total distance of sessions in km (for sessions coming from strava distance has to be converted from M to KM)
function getTotalDistanceOfSessions (sessions) {
    let totalDistance = 0;
    for (const session of sessions) {
        if (typeof session.distance === "number" && !isNaN(session.distance)) {
            let distanceKm = session.distance
            if (session?.dataSource === "STRAVA" || session?.dataSource === "MANUALLY") {
                // strava distances are in meters. Convert to km by dividing by 1000. Round to one decimal
                distanceKm = parseFloat((distanceKm / 1000).toFixed(1));
            }
            totalDistance += distanceKm;
        }
    }
    return totalDistance;
}

// helper function to convert an array 'M:SS'string to seconds
function convertStringToSeconds(pace) {
  const [min, sec] = pace.split(':').map(Number);
  const totalSeconds = min * 60 + sec;
  return totalSeconds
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




// new function for getting the completed distance by activity 
function getDistanceActivitiesAndManuallyChecked(activities, planned) {
  let activityDistance = 0;
  let manuallyCompletedTrainings = 0;

  activityDistance = getTotalDistanceOfSessions(activities);
  const manuallyCheckedSessions = planned.filter(item => item.completed === true && item.activity == null && item.type !== "REST");
  manuallyCompletedTrainings = getTotalDistanceOfSessions(manuallyCheckedSessions);

  return activityDistance + manuallyCompletedTrainings


}

// get training plan input metrics from individual answers
function getDataFromAnswers(answers) {
  let answerData = {};
  for (let answer of answers) {
    answerData[answer.question] = answer.answer;
  }
  return answerData;
}

// get all (not) completed sessions
function getTrainingSessionsOnCompletion (sessions, completed = null) {
      // filter the session by the date completion
      let filteredSessions = [];
      // If completed is null, include all sessions
      // If completed is true, include only completed sessions
      // If completed is false, include only not completed sessions
      for (const session of sessions) {
        if (completed === null || session.completed === completed) {
          filteredSessions.push(session);
      }
      }
      return filteredSessions
}


function SummaryCard({ title, value }) {
  return (
    <Card className="text-center">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{value}</div>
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

  const fetchUserAnswers = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/answers/user", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        return data.data;
      }
    } catch (error) {
      console.error("Failed to fetch user answers:", error);
      toast.error("Failed to load your questionnaire answers");
    }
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


  const adaptPlan = async (answers, updatedPace) => {

  }

    // // Transform answers into the format needed for display
    // const personalQuestions = userAnswers
    // .filter((answer) => answer.question !== "stravaConnection")
    // .map((answer) => ({
    //   question: formatQuestionText(answer.question),
    //   answer: formatAnswer(answer.question, answer.answer),
    //   answers:
    //     answer.question === "sportsToImprove"
    //       ? formatAnswer(answer.question, answer.answer)
    //       : null,
    //   color: "bg-purple-600",
    // }));
