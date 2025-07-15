import { useEffect, useState } from "react";
import { getTrainingPlans, getActivities } from "../../api/analytics/analytics";
import { XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, LineChart, Line } from "recharts";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"

export default function Analytics2() {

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
    const [overallKmDifferenceTillToday, setOverallKmDifferenceTillToday] = useState(0);



    useEffect(() =>{
        const fetchData = async () => {

            // 1. get training sessions and set them in the state variable
            const result =  await getTrainingPlans();
            setTrainingPlans(result);
            // get amount of sessions in first training plan
            const sessions = result[0].trainingSessions;
            setTrainingSessions(sessions);

            // 2. get activities and set them to the state variable
            const activities = await getActivities();


            //get overall training plan progress from the amount of complete training sessions
            // 1. by amount of completed sessions
            const completedTrainings = getTrainingSessionsOnCompletion(sessions, true);
            const allTrainings = getTrainingSessionsOnCompletion(sessions, null);
            const progress = completedTrainings.length / allTrainings.length
            const progress_pct = formatDecimalToPct(progress)
            setOverallTrainingPlanProgress(progress_pct);

            // 2. By activity kilometers compared to the planned kilometers
            const { completionPctUntilToday, absoluteDifferenceToPlan } = getTrainingProgressUntilNow(allTrainings, activities);
            console.log(`overall completion ${completionPctUntilToday} km diff: ${absoluteDifferenceToPlan}`)
            setOverallPrograssTillToday(completionPctUntilToday);
            setOverallKmDifferenceTillToday(absoluteDifferenceToPlan);


            // get the current date range based on the selection of the dropdown
            let endDate = toDateOnly(new Date());
            endDate.setDate(endDate.getDate() + 7);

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
            let totalActivityDistance = getTotalDistanceOfSessions(filteredActivities);
            
            let cummulativePlannedDistance = 0;
            let cummulativeActivityDistance = 0;
            let chartData = dateRange.map(date => {
                let endDate = new Date(date);
                endDate.setDate(endDate.getDate() + 1);
                // use filtered sessions to optimize search space and thus runtime at bit. (searching only in pre-filtered not in entire sesion data)
                cummulativePlannedDistance += getTotalDistanceOfSessions(filterTrainingSessions(filteredSessions, date, endDate));
                const currentActivitties = filterActivities(filteredActivities, date, endDate);
                cummulativeActivityDistance += getTotalDistanceOfSessions(currentActivitties);
                return {
                    date: date.toLocaleDateString("de-DE"),
                    plannedDistance: cummulativePlannedDistance,
                    actualActivities: cummulativeActivityDistance
                }
              });
            setChartData(chartData);

            // calculate the ratio of planned and actual progress
            const currentTimeFrameProgress = totalActivityDistance / totalDistance;
            const currentTimeFrameProgress_pct = formatDecimalToPct(currentTimeFrameProgress);
            setCurrentTimeFrameProgress(currentTimeFrameProgress_pct);
            
            

        }

        fetchData();
    }, [selectedTimeFrame])

    return (
        <div className="m-5">
            <h1 className="text-3xl font-bold mb-6 text-primary">Training Analytics</h1>
            <p>{trainingPlans.length}</p>
            <p>Total planned distance: {totalDistance}</p>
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
            <p>Selected time frame: {selectedTimeFrame}</p>
            <p>Daterange: {dateList.length}</p>
            <div className="my-6">

                <div className="grid grid-cols-4 gap-4 my-6">
                    <Card className="text-center">                
                        <div>Overall Training Plan Progress {overallTrainingPlanProgress}</div>
                    </Card>
                    <Card className="text-center">                
                    <div>This {timeFrameLabels[selectedTimeFrame]} Progress:  {currentTimeFrameProgress}</div>
                    </Card>
                    <Card>                
                        <div className="text-center">Overall Traing Plan progress (by KM) {overallPrograssTillToday}</div>
                    </Card>
                    <Card>                
                    <div className="text-center">
                      You are {
                        overallKmDifferenceTillToday > 0
                          ? "ahead"
                          : overallKmDifferenceTillToday < 0
                            ? "behind"
                            : "on track"
                      } by {Math.abs(overallKmDifferenceTillToday)} KM
                    </div>
                    </Card>
                </div>
                <Card className="flex shadow-lg">
                <ChartLineDefault chartData={chartData}/>
                </Card>
            </div>
        </div>);
}

const timeFrameLabels = {
  "7": "Week's",
  "30": "Month's",
  "90": "Three month"
};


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
  if (!plannedSessions || plannedSessions.length === 0) return [];

  // Find the earliest session date
  let startDate = toDateOnly(new Date(plannedSessions[0].scheduledDate));
  for (let session of plannedSessions) {
    const currentDate = toDateOnly(new Date(session.scheduledDate));
    if (currentDate < startDate) {
      startDate = currentDate;
    }
  }

  // Set endDate to today (or today + 7  a week ahead for testing)
  let endDate = toDateOnly(new Date());
  endDate.setDate(endDate.getDate() + 7); 

  // get planned sessions in this time frame
  const filteredTrainings = filterTrainingSessions(plannedSessions, startDate, endDate);
  const trainingKM = getTotalDistanceOfSessions(filteredTrainings);

  // get acutal activities in this time frame
  const filteredActivities = filterActivities(activities, startDate, endDate);
  const activityKM = getTotalDistanceOfSessions(filteredActivities);

  const completion_pct = formatDecimalToPct(activityKM / trainingKM);
  const abs_diff_activity_training_km = activityKM - trainingKM;
  return {
    completionPctUntilToday: completion_pct,
    absoluteDifferenceToPlan: abs_diff_activity_training_km
  };
}

function formatDecimalToPct(num) {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1
  }).format(num);
}

function toDateOnly(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

function getTotalDistanceOfSessions (sessions) {
    let totalDistance = 0;
    for (const session of sessions) {
        if (typeof session.distance === "number" && !isNaN(session.distance)) {
            let distanceKm = session.distance
            if (session?.dataSource === "STRAVA") {
                // strava distances are in meters. Convert to km by dividing by 1000. Round to one decimal
                distanceKm = parseFloat((distanceKm / 1000).toFixed(1));
            }
            totalDistance += distanceKm;
        }
    }
    return totalDistance;
}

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

// dummy placeholder chart:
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