/**
 * Custom React hook for fetching and calculating analytics data for the training dashboard.
 * Handles fetching training plans, activities, user answers, and computes all progress metrics and chart data.
 * Returns all relevant analytics state for use in the Analytics page.
 */
import { useEffect, useState } from "react";
import { getTrainingPlans, getActivities } from "../api/analytics/analytics";
import { toDateOnly } from "./formatters";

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

export default function useAnalyticsData(selectedTimeFrame, planUpdateDate) {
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
  const [analyticsStartDate, setAnalyticsStartDate] = useState(new Date());

  useEffect(() => {
    /**
     * Fetches all analytics data and computes derived metrics whenever
     * the selected time frame or plan update date changes.
     * This ensures the dashboard always shows up-to-date analytics.
     */
    const fetchData = async () => {
      // 1. Fetch all training plans for the user
      const result = await getTrainingPlans();
      setTrainingPlans(result);
      const sessions = result[0].trainingSessions;
      setTrainingSessions(sessions);

      // 2. Normalize all relevant dates to midnight for accurate comparisons
      //    (prevents time-of-day from affecting analytics)
      const planUpdatedDate = result[0]?.updatedAtDate ? toDateOnly(new Date(result[0].updatedAtDate)) : null;

      // 2. Get the plan's original start date (first scheduled session)
      let planStartDate = getTrainingPlanStartDate(sessions); // returns a Date
      planStartDate = toDateOnly(planStartDate);

      // 3. The analytics start date is the later of planStartDate and planUpdatedDate
      let analyticsStartDate = planStartDate;
      if (planUpdatedDate && planStartDate < planUpdatedDate) {
        analyticsStartDate = planUpdatedDate;
      }
      setAnalyticsStartDate(analyticsStartDate);

      // 4. Set analytics end date to today (normalized)
      const analyticsEndDate = toDateOnly(new Date());

      // 5. Calculate the chart window: show only data within the selected time frame
      let chartWindowStart = new Date(analyticsEndDate);
      chartWindowStart.setDate(chartWindowStart.getDate() - Number(selectedTimeFrame));
      chartWindowStart = toDateOnly(chartWindowStart);

      // 6. Filter sessions and activities to only those within the analytics window
      //    (excludes REST sessions because of 0 distance)
      const filteredSessions = filterTrainingSessions(sessions, analyticsStartDate, analyticsEndDate);
      setTotalDistance(getTotalDistanceOfSessions(filteredSessions));
      let dateRange = getDateRange(chartWindowStart, analyticsEndDate);
      setDateList(dateRange);

      // 7. Fetch all activities for the user
      const activities = await getActivities();
      setActivities(activities);

      // 8. Calculate progress metric for summary cards
      const completedTrainings = getTrainingSessionsOnCompletion(sessions, true);
      const allTrainings = getTrainingSessionsOnCompletion(sessions, null);
      const progress = completedTrainings.length / allTrainings.length;
      setOverallTrainingPlanProgress(progress);

      // 9. Filter activities for the analytics window
      const filteredActivities = filterActivities(activities, analyticsStartDate, analyticsEndDate);
      let totalActivityDistance = getDistanceActivitiesAndManuallyChecked(filteredActivities, completedTrainings);

      // 10. Calculate cumulative planned and actual distances for the chart
      //     (cumulative logic to see compounding progess i.e. being ahead or behind the training plan)
      let cummulativePlannedDistance = 0;
      let cummulativeActivityDistance = 0;
      let chartData = dateRange.map(date => {
        let endDate = new Date(date);
        endDate.setDate(endDate.getDate() + 1);
        // For each day, sum up all planned and actual distances up to that day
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

      // 11. Calculate overall progress and differences for summary cards
      const  overallKmDifferenceTillToday = cummulativeActivityDistance - cummulativePlannedDistance;
      setOverallKmDifferenceTillToday(overallKmDifferenceTillToday);
      const overallPrograssTillToday = cummulativeActivityDistance / cummulativePlannedDistance;
      setOverallPrograssTillToday(overallPrograssTillToday);
      const overallPctDifferenceTillToday = overallPrograssTillToday - 1;
      setOverallPctDifferenceTillToday(overallPctDifferenceTillToday);

      // 12. Set chart data for the chart component in the analytics page
      setChartData(chartData);

      // 13. Calculate current time frame progress for the summary card
      const currentTimeFrameProgress = totalActivityDistance / getTotalDistanceOfSessions(filteredSessions);
      setCurrentTimeFrameProgress(currentTimeFrameProgress);

      // 14. Fetch user answers for user answers like pace data
      let answers = await fetchUserAnswers();
      let answerData = getDataFromAnswers(answers);
      setUserAnswers(answerData);
      let paceTarget = answerData.targetTime;
      let paceTargetSeconds = convertStringToSeconds(paceTarget);
      setPaceTarget(paceTargetSeconds);
    };
    fetchData();
  }, [selectedTimeFrame, planUpdateDate]);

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
    analyticsStartDate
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
  
  // Returns all training sessions within the given date range (excludes REST sessions)
  const filterTrainingSessions = (trainingSessions, startDate, endDate) => {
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

  // get the date of the earliest session in the trainingplan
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
  
  // gets the total distance of sessions in km (for sessions coming from strava distance & manual entry has to be converted from M to KM)
  export function getTotalDistanceOfSessions (sessions) {
      let totalDistance = 0;
      for (const session of sessions) {
          if (typeof session.distance === "number" && !isNaN(session.distance)) {
              let distanceKm = session.distance
              if (session?.dataSource === "STRAVA" || session?.dataSource === "MANUALLY") {
                  // strava distances & manual entry are in meters. Convert to km by dividing by 1000. Round to one decimal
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


  // Function for getting the completed distance by activity.
  // These activities derived from acutal activities or completed trainings where no activity has been matched
export function getDistanceActivitiesAndManuallyChecked(activities, planned) {
    let activityDistance = 0;
    let manuallyCompletedTrainings = 0;
  
    activityDistance = getTotalDistanceOfSessions(activities);
    const manuallyCheckedSessions = planned.filter(item => item.completed === true && item.activity == null && item.type !== "REST");
    manuallyCompletedTrainings = getTotalDistanceOfSessions(manuallyCheckedSessions);
  
    return activityDistance + manuallyCompletedTrainings
  }