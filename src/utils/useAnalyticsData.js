import { useEffect, useState } from "react";
import { getTrainingPlans, getActivities } from "../api/analytics/analytics";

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
    // Optionally show a toast here
  }
};

export default function useAnalyticsData(selectedTimeFrame) {
  const [trainingPlans, setTrainingPlans] = useState([]);
  const [activities, setActivities] = useState([]);
  const [trainingSessions, setTrainingSessions] = useState([]);
  const [totalDistance, setTotalDistance] = useState(0);
  const [dateList, setDateList] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [overallTrainingPlanProgress, setOverallTrainingPlanProgress] = useState(0);
  const [currentTimeFrameProgress, setCurrentTimeFrameProgress] = useState(0);
  const [overallPrograssTillToday, setOverallPrograssTillToday] = useState(0);
  const [overallPctDifferenceTillToday, setOverallPctDifferenceTillToday] = useState(0);
  const [overallKmDifferenceTillToday, setOverallKmDifferenceTillToday] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [paceTargetSeconds, setPaceTarget] = useState("");
  const [trainingPlanStart, setTrainingPlanStart] = useState(new Date());

  useEffect(() => {
    const fetchData = async () => {
      const result = await getTrainingPlans();
      setTrainingPlans(result);
      const sessions = result[0].trainingSessions;
      setTrainingSessions(sessions);

      const activities = await getActivities();
      setActivities(activities);

      const completedTrainings = getTrainingSessionsOnCompletion(sessions, true);
      const allTrainings = getTrainingSessionsOnCompletion(sessions, null);
      const progress = completedTrainings.length / allTrainings.length;
      setOverallTrainingPlanProgress(progress);

      // const { completionPctUntilToday, absoluteDifferenceToPlan, completionDiffUntilTodayPct, trainingStart } = getTrainingProgressUntilNow(allTrainings, activities);
      // console.log("startdate");
      // console.log(trainingStart)
      // setOverallPrograssTillToday(completionPctUntilToday);
      // setOverallKmDifferenceTillToday(absoluteDifferenceToPlan);
      // setOverallPctDifferenceTillToday(completionDiffUntilTodayPct);
      // setTrainingPlanStart(trainingStart);

      let trainingStartDate = getTrainingPlanStartDate(sessions);
      setTrainingPlanStart(trainingStartDate);

      let endDate = new Date();
      endDate.setDate(endDate.getDate());
      let startDate = new Date(endDate);
      startDate.setDate(endDate.getDate() - Number(selectedTimeFrame));

      // select either chart
      startDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
      const filteredSessions = filterTrainingSessions(sessions, startDate, endDate);
      setTotalDistance(getTotalDistanceOfSessions(filteredSessions));
      let dateRange = getDateRange(startDate, endDate);
      setDateList(dateRange);

      const filteredActivities = filterActivities(activities, trainingStartDate, endDate);
      let totalActivityDistance = getDistanceActivitiesAndManuallyChecked(filteredActivities, completedTrainings);

      let cummulativePlannedDistance = 0;
      let cummulativeActivityDistance = 0;
      let chartData = dateRange.map(date => {
        let endDate = new Date(date);
        endDate.setDate(endDate.getDate() + 1);
        const currentPlannedSessions = filterTrainingSessions(filteredSessions, date, endDate);
        cummulativePlannedDistance += getTotalDistanceOfSessions(currentPlannedSessions);
        const currentActivitties = filterActivities(filteredActivities, date, endDate);
        cummulativeActivityDistance += getDistanceActivitiesAndManuallyChecked(currentActivitties, currentPlannedSessions);
        return {
          date: date.toLocaleDateString("de-DE"),
          plannedDistance: cummulativePlannedDistance,
          actualActivities: cummulativeActivityDistance
        }
      });
      // set data from chart
      const  overallKmDifferenceTillToday = cummulativeActivityDistance - cummulativePlannedDistance
      setOverallKmDifferenceTillToday(overallKmDifferenceTillToday)
      const overallPrograssTillToday = cummulativeActivityDistance / cummulativePlannedDistance
      setOverallPrograssTillToday(overallPrograssTillToday)
      const overallPctDifferenceTillToday = overallPrograssTillToday - 1 
      setOverallPctDifferenceTillToday(overallPctDifferenceTillToday);




      setChartData(chartData);

      const currentTimeFrameProgress = totalActivityDistance / getTotalDistanceOfSessions(filteredSessions);
      setCurrentTimeFrameProgress(currentTimeFrameProgress);

      let answers = await fetchUserAnswers();
      let answerData = getDataFromAnswers(answers);
      setUserAnswers(answerData);
      let paceTarget = answerData.targetTime;
      let paceTargetSeconds = convertStringToSeconds(paceTarget);
      setPaceTarget(paceTargetSeconds);
    };
    fetchData();
  }, [selectedTimeFrame]);

  return {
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
    trainingPlanStart
  };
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
        if(session.type != "REST") {
          let sessionDate = new Date(session.scheduledDate);
          sessionDate = toDateOnly(sessionDate);
          if ((startDate <= sessionDate) && (sessionDate < endDate)) {
              filteredSessions.push(session)
          }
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

  function getTrainingPlanStartDate(plannedSessions) {
    // Find the earliest session date
    let startDate = toDateOnly(new Date(plannedSessions[0].scheduledDate));
    for (let session of plannedSessions) {
      const currentDate = toDateOnly(new Date(session.scheduledDate));
      if (currentDate < startDate) {
        startDate = currentDate;
      }
    }
    return startDate;
  }
  
  // function getTrainingProgressUntilNow(plannedSessions, activities) {
  //   // Overview:
  //   // 1. Find the earliest planned session date
  //   // 2. Set end date to today (+7 days for testing)
  //   // 3. Filter planned sessions and activities within the date range
  //   // 4. Calculate total planned and actual kilometers
  //   // 5. Calculate completion percentage and absolute difference
  //       // 5.2 Consider difference pace metrics for events: Running - min/km, Swimming, min/100m, Cycling - km/h
  //   // 6. Return results as an object
  
  //   if (!plannedSessions || plannedSessions.length === 0) return [];
  
  //   // Find the earliest session date
  //   let startDate = toDateOnly(new Date(plannedSessions[0].scheduledDate));
  //   for (let session of plannedSessions) {
  //     const currentDate = toDateOnly(new Date(session.scheduledDate));
  //     if (currentDate < startDate) {
  //       startDate = currentDate;
  //     }
  //   }
  //   console.log(startDate);
  
  //   // Set endDate to today
  //   let endDate = toDateOnly(new Date());
  //   endDate.setDate(endDate.getDate()); 
  
  //   // get planned sessions in this time frame
  //   const filteredTrainings = filterTrainingSessions(plannedSessions, startDate, endDate);
  //   const trainingKM = getTotalDistanceOfSessions(filteredTrainings);
  
  //   // get acutal activities in this time frame
  //   const filteredActivities = filterActivities(activities, startDate, endDate);
  //   const activityKM = getDistanceActivitiesAndManuallyChecked(filteredActivities, filteredTrainings);
  
  //   // set calculate metrics
  //   const completion_pct = formatDecimalToPct(activityKM / trainingKM);
  //   const completion_diff_pct = (activityKM / trainingKM - 1)
  //   const abs_diff_activity_training_km = activityKM - trainingKM;
  //   return {
  //     completionPctUntilToday: completion_pct,
  //     absoluteDifferenceToPlan: abs_diff_activity_training_km,
  //     completionDiffUntilTodayPct: completion_diff_pct,
  //     trainingStart : startDate
  //   };
  // }
  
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


  // new function for getting the completed distance by activity 
function getDistanceActivitiesAndManuallyChecked(activities, planned) {
    let activityDistance = 0;
    let manuallyCompletedTrainings = 0;
  
    activityDistance = getTotalDistanceOfSessions(activities);
    const manuallyCheckedSessions = planned.filter(item => item.completed === true && item.activity == null && item.type !== "REST");
    manuallyCompletedTrainings = getTotalDistanceOfSessions(manuallyCheckedSessions);
  
    return activityDistance + manuallyCompletedTrainings
  
  
  }