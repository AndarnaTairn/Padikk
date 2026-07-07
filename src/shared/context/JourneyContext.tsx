/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useState } from "react";

import type { DayPlan, JourneyState } from "../types";
import { clearJourney, loadJourney, saveJourney } from "../storage/journeyStorage";
import {
  addDays,
  formatDateString,
  regenerateRemainingJourney,
} from "../services/planner/journeyPlanner";

const getDateDifferenceInDays = (d1: string, d2: string): number => {
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  date1.setHours(0, 0, 0, 0);
  date2.setHours(0, 0, 0, 0);
  const diffTime = date2.getTime() - date1.getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
};

const calculateStreak = (
  dayPlans: DayPlan[],
  todayStr: string
): { currentStreak: number; longestStreak: number } => {
  const completedDates = new Set<string>();
  dayPlans.forEach((dayPlan) => {
    dayPlan.topics.forEach((topic) => {
      if (topic.completed && topic.completedAt) {
        completedDates.add(topic.completedAt.split("T")[0]);
      }
    });
  });

  if (completedDates.size === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  let currentStreak = 0;
  const checkDate = new Date(todayStr);
  const studiedToday = completedDates.has(formatDateString(checkDate));
  const yesterdayDate = addDays(checkDate, -1);
  const studiedYesterday = completedDates.has(formatDateString(yesterdayDate));

  if (studiedToday || studiedYesterday) {
    let tempDate = studiedToday ? checkDate : yesterdayDate;
    while (completedDates.has(formatDateString(tempDate))) {
      currentStreak++;
      tempDate = addDays(tempDate, -1);
    }
  }

  let longestStreak = 0;
  const sortedDates = Array.from(completedDates).sort();

  if (sortedDates.length > 0) {
    let currentLongest = 1;
    for (let i = 1; i < sortedDates.length; i++) {
      const prev = sortedDates[i - 1];
      const curr = sortedDates[i];
      const diff = getDateDifferenceInDays(prev, curr);
      if (diff === 1) {
        currentLongest++;
      } else if (diff > 1) {
        longestStreak = Math.max(longestStreak, currentLongest);
        currentLongest = 1;
      }
    }
    longestStreak = Math.max(longestStreak, currentLongest);
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
  };
};

const checkBadgeUnlocks = (journey: JourneyState, streak: number): string[] => {
  const unlocked = new Set<string>(journey.unlockedBadges);
  const allTopics = journey.dayPlans.flatMap((day) => day.topics);
  const totalCompletedTopics = allTopics.filter((topic) => topic.completed).length;

  if (totalCompletedTopics >= 1) {
    unlocked.add("first-quest");
  }

  if (streak >= 3) {
    unlocked.add("streak-3");
  }
  if (streak >= 7) {
    unlocked.add("streak-7");
  }

  const moduleTopicMap: Record<string, { total: number; completed: number }> = {};
  journey.dayPlans.forEach((dayPlan) => {
    dayPlan.topics.forEach((topic) => {
      if (!moduleTopicMap[topic.moduleId]) {
        moduleTopicMap[topic.moduleId] = { total: 0, completed: 0 };
      }
      moduleTopicMap[topic.moduleId].total++;
      if (topic.completed) {
        moduleTopicMap[topic.moduleId].completed++;
      }
    });
  });

  const hasCompletedAnyModule = Object.values(moduleTopicMap).some(
    (module) => module.total > 0 && module.completed === module.total
  );
  if (hasCompletedAnyModule) {
    unlocked.add("module-master");
  }

  if (allTopics.length > 0 && totalCompletedTopics / allTopics.length >= 0.5) {
    unlocked.add("halfway-hero");
  }

  if (allTopics.length > 0 && totalCompletedTopics === allTopics.length) {
    unlocked.add("subject-master");
  }

  return Array.from(unlocked);
};

interface JourneyContextType {
  journey: JourneyState | null;
  isLoading: boolean;
  showMissedDaysPrompt: boolean;
  missedDaysCount: number;
  completeTopic: (dayNumber: number, topicId: string, completed: boolean) => void;
  resetJourney: () => void;
  resumeOriginalPlan: () => void;
  regenerateRemainingPlan: () => void;
  simulateNextDay: () => void;
  simulate7Days: () => void;
  resetSimulatedDate: () => void;
}

const JourneyContext = createContext<JourneyContextType | undefined>(undefined);

export const JourneyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [journey, setJourney] = useState<JourneyState | null>(() => loadJourney());
  const [dismissedMissedPromptForDate, setDismissedMissedPromptForDate] = useState<string | null>(null);

  const todayStr = journey?.currentSimulatedDate || formatDateString(new Date());
  const missedDaysCount =
    !journey?.lastActiveDate || todayStr === journey.lastActiveDate
      ? 0
      : getDateDifferenceInDays(journey.lastActiveDate, todayStr) <= 1
        ? 0
        : journey.dayPlans.filter(
            (plan) =>
              plan.date > journey.lastActiveDate! &&
              plan.date < todayStr &&
              !plan.completed
          ).length;
  const showMissedDaysPrompt =
    missedDaysCount > 0 && dismissedMissedPromptForDate !== todayStr;

  const completeTopic = useCallback(
    (dayNumber: number, topicId: string, completed: boolean) => {
      if (!journey) return;

      const activeDate = journey.currentSimulatedDate || formatDateString(new Date());
      const updatedPlans = journey.dayPlans.map((dayPlan) => {
        if (dayPlan.dayNumber !== dayNumber) {
          return dayPlan;
        }

        const updatedTopics = dayPlan.topics.map((topic) =>
          topic.id === topicId
            ? {
                ...topic,
                completed,
                completedAt: completed ? activeDate : null,
              }
            : topic
        );

        return {
          ...dayPlan,
          topics: updatedTopics,
          completed: updatedTopics.length > 0 && updatedTopics.every((topic) => topic.completed),
        };
      });

      const allTopics = updatedPlans.flatMap((day) => day.topics);
      const completedTopicsCount = allTopics.filter((topic) => topic.completed).length;
      const moduleTopicMap: Record<string, { total: number; completed: number }> = {};
      updatedPlans.forEach((dayPlan) => {
        dayPlan.topics.forEach((topic) => {
          if (!moduleTopicMap[topic.moduleId]) {
            moduleTopicMap[topic.moduleId] = { total: 0, completed: 0 };
          }
          moduleTopicMap[topic.moduleId].total++;
          if (topic.completed) {
            moduleTopicMap[topic.moduleId].completed++;
          }
        });
      });

      const completedModulesCount = Object.values(moduleTopicMap).filter(
        (module) => module.total > 0 && module.completed === module.total
      ).length;
      const originalTopic = journey.dayPlans
        .find((dayPlan) => dayPlan.dayNumber === dayNumber)
        ?.topics.find((topic) => topic.id === topicId);
      const xpChange = originalTopic ? originalTopic.xp : 20;
      const newTotalXP = completed
        ? journey.totalXP + xpChange
        : Math.max(0, journey.totalXP - xpChange);
      const { currentStreak, longestStreak } = calculateStreak(updatedPlans, activeDate);

      const draftState: JourneyState = {
        ...journey,
        dayPlans: updatedPlans,
        totalXP: newTotalXP,
        completedTopics: completedTopicsCount,
        completedModules: completedModulesCount,
      };

      const finalState: JourneyState = {
        ...draftState,
        streak: currentStreak,
        longestStreak: Math.max(journey.longestStreak, longestStreak),
        unlockedBadges: checkBadgeUnlocks(draftState, currentStreak),
        lastActiveDate: activeDate,
      };

      setJourney(finalState);
      saveJourney(finalState);
    },
    [journey]
  );

  const resetJourney = useCallback(() => {
    clearJourney();
    setJourney(null);
    setDismissedMissedPromptForDate(null);
  }, []);

  const resumeOriginalPlan = useCallback(() => {
    if (!journey) return;

    const activeDate = journey.currentSimulatedDate || formatDateString(new Date());
    const updatedJourney = {
      ...journey,
      lastActiveDate: activeDate,
    };

    setJourney(updatedJourney);
    saveJourney(updatedJourney);
    setDismissedMissedPromptForDate(activeDate);
  }, [journey]);

  const regenerateRemainingPlan = useCallback(() => {
    if (!journey) return;

    const activeDate = journey.currentSimulatedDate || formatDateString(new Date());
    let activeDayIndex = journey.dayPlans.findIndex((dayPlan) => dayPlan.date === activeDate);
    if (activeDayIndex === -1) {
      activeDayIndex = journey.dayPlans.findIndex((dayPlan) => !dayPlan.completed);
    }
    if (activeDayIndex === -1) {
      activeDayIndex = journey.dayPlans.length - 1;
    }

    const updatedJourney = {
      ...journey,
      dayPlans: regenerateRemainingJourney(journey.dayPlans, activeDayIndex, activeDate),
      lastActiveDate: activeDate,
    };

    setJourney(updatedJourney);
    saveJourney(updatedJourney);
    setDismissedMissedPromptForDate(activeDate);
  }, [journey]);

  const simulateNextDay = useCallback(() => {
    if (!journey) return;

    const currentBase = journey.currentSimulatedDate
      ? new Date(journey.currentSimulatedDate)
      : new Date();
    const nextDate = addDays(currentBase, 1);
    const updatedJourney = {
      ...journey,
      currentSimulatedDate: formatDateString(nextDate),
    };

    setJourney(updatedJourney);
    saveJourney(updatedJourney);
    setDismissedMissedPromptForDate(null);
  }, [journey]);

  const simulate7Days = useCallback(() => {
    if (!journey) return;

    const currentBase = journey.currentSimulatedDate
      ? new Date(journey.currentSimulatedDate)
      : new Date();
    const nextDate = addDays(currentBase, 7);
    const updatedJourney = {
      ...journey,
      currentSimulatedDate: formatDateString(nextDate),
    };

    setJourney(updatedJourney);
    saveJourney(updatedJourney);
    setDismissedMissedPromptForDate(null);
  }, [journey]);

  const resetSimulatedDate = useCallback(() => {
    if (!journey) return;

    const updatedJourney = { ...journey };
    delete updatedJourney.currentSimulatedDate;

    setJourney(updatedJourney);
    saveJourney(updatedJourney);
    setDismissedMissedPromptForDate(null);
  }, [journey]);

  return (
    <JourneyContext.Provider
      value={{
        journey,
        isLoading: false,
        showMissedDaysPrompt,
        missedDaysCount,
        completeTopic,
        resetJourney,
        resumeOriginalPlan,
        regenerateRemainingPlan,
        simulateNextDay,
        simulate7Days,
        resetSimulatedDate,
      }}
    >
      {children}
    </JourneyContext.Provider>
  );
};

export const useJourney = () => {
  const context = useContext(JourneyContext);
  if (context === undefined) {
    throw new Error("useJourney must be used within a JourneyProvider");
  }
  return context;
};
