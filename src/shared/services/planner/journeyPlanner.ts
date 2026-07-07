import type { Topic, DayPlan, Difficulty, Subject } from "../../types";
import type { ParsedModule } from "../parser/topicParser";

/**
 * Format Date object to YYYY-MM-DD string.
 */
export const formatDateString = (date: Date): string => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

/**
 * Adds days to a date and returns a new Date object.
 */
export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

/**
 * Deterministically generates topic metadata (XP, duration, difficulty) based on topic text.
 */
const getTopicMetadata = (title: string, moduleId: string, subjectId: string, index: number): Topic => {
  const cleanTitle = title.trim();
  const length = cleanTitle.length;

  let difficulty: Difficulty = "medium";
  let xp = 20;
  let estimatedMinutes = 30;

  if (length < 15) {
    difficulty = "easy";
    xp = 10;
    estimatedMinutes = 15;
  } else if (length > 30 || index % 4 === 0) {
    difficulty = "hard";
    xp = 30;
    estimatedMinutes = 45;
  }

  return {
    id: `topic-${index}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    title: cleanTitle,
    moduleId,
    subjectId,
    completed: false,
    completedAt: null,
    xp,
    estimatedMinutes,
    difficulty,
  };
};

/**
 * Generates an initial DayPlan[] from parsed syllabus modules and a target duration.
 * Ensures no study days are empty by injecting structured reviews if topics < duration.
 */
export const generateJourneyPlan = (
  parsedModules: ParsedModule[],
  durationDays: number,
  startDate: Date = new Date()
): DayPlan[] => {
  const dayPlans: DayPlan[] = [];
  
  // 1. Flatten all topics into a single ordered list
  const flatTopics: Topic[] = [];
  let topicIndex = 0;

  parsedModules.forEach((mod) => {
    mod.topics.forEach((topicText) => {
      flatTopics.push(getTopicMetadata(topicText, mod.id, "", topicIndex++));
    });
  });

  const totalTopics = flatTopics.length;
  if (totalTopics === 0) return [];

  // 2. Initialize empty day plans
  for (let d = 0; d < durationDays; d++) {
    const targetDate = addDays(startDate, d);
    dayPlans.push({
      dayNumber: d + 1,
      date: formatDateString(targetDate),
      topics: [],
      completed: false,
    });
  }

  // 3. Distribute topics
  if (totalTopics >= durationDays) {
    // If topics >= days, distribute evenly using a scale factor
    flatTopics.forEach((topic, idx) => {
      const assignedDay = Math.floor((idx * durationDays) / totalTopics);
      const dayPlan = dayPlans[assignedDay];
      if (dayPlan) {
        dayPlan.topics.push(topic);
      }
    });
  } else {
    // If topics < days, place the core topics on spaced-out days, and fill in the rest with reviews
    flatTopics.forEach((topic, idx) => {
      const assignedDay = Math.floor((idx * durationDays) / totalTopics);
      const dayPlan = dayPlans[assignedDay];
      if (dayPlan) {
        dayPlan.topics.push(topic);
      }
    });

    // Backfill empty days with structured reviews of preceding topics
    let lastActiveModuleId = parsedModules[0]?.id || "default";
    let lastActiveModuleName = parsedModules[0]?.title || "General";

    for (let d = 0; d < durationDays; d++) {
      const dayPlan = dayPlans[d];
      
      // Track what module we are currently on based on assigned topics
      if (dayPlan.topics.length > 0) {
        const firstTopic = dayPlan.topics[0];
        const associatedModule = parsedModules.find(m => m.id === firstTopic.moduleId);
        if (associatedModule) {
          lastActiveModuleId = associatedModule.id;
          lastActiveModuleName = associatedModule.title;
        }
      }

      // If the day has no topics, inject a custom revision topic
      if (dayPlan.topics.length === 0) {
        const cleanModuleName = lastActiveModuleName.replace(/^(module|unit|chapter)\b\s*\d*[:.-]?\s*/i, '');
        dayPlan.topics.push({
          id: `review-day-${d + 1}-${Date.now()}`,
          title: `Revision & Practice: ${cleanModuleName}`,
          moduleId: lastActiveModuleId,
          subjectId: "",
          completed: false,
          completedAt: null,
          xp: 10,
          estimatedMinutes: 20,
          difficulty: "easy",
        });
      }
    }
  }

  return dayPlans;
};

/**
 * Generates an initial DayPlan[] from multiple subjects for a semester.
 * Distributes one topic from each subject per day equally.
 */
export const generateMultiSubjectJourneyPlan = (
  subjects: Subject[],
  durationDays: number,
  startDate: Date = new Date()
): DayPlan[] => {
  const dayPlans: DayPlan[] = [];

  // Initialize empty day plans
  for (let d = 0; d < durationDays; d++) {
    const targetDate = addDays(startDate, d);
    dayPlans.push({
      dayNumber: d + 1,
      date: formatDateString(targetDate),
      topics: [],
      completed: false,
    });
  }

  // Flatten all topics from all subjects, maintaining subject association
  const subjectTopicQueues: Topic[][] = subjects.map((subject) => {
    const allTopics: Topic[] = [];
    subject.modules.forEach((mod) => {
      mod.topics.forEach((topic) => {
        allTopics.push(topic);
      });
    });
    return allTopics;
  });

  // Round-robin distribution: take one topic from each subject and assign to each day
  let dayIndex = 0;
  const topicIndexPerSubject = Array(subjects.length).fill(0);

  while (dayIndex < durationDays) {
    const dayPlan = dayPlans[dayIndex];
    let addedAnyTopic = false;

    // Try to add one topic from each subject to this day
    for (let subjectIdx = 0; subjectIdx < subjects.length; subjectIdx++) {
      const queue = subjectTopicQueues[subjectIdx];
      const currentIndex = topicIndexPerSubject[subjectIdx];

      if (currentIndex < queue.length) {
        dayPlan.topics.push(queue[currentIndex]);
        topicIndexPerSubject[subjectIdx]++;
        addedAnyTopic = true;
      }
    }

    // If we added at least one topic, move to next day
    if (addedAnyTopic) {
      dayIndex++;
    } else {
      // No more topics from any subject - we're done
      break;
    }
  }

  // Backfill remaining empty days with review topics
  for (let d = 0; d < durationDays; d++) {
    const dayPlan = dayPlans[d];

    if (dayPlan.topics.length === 0) {
      // Create review topics for each subject
      subjects.forEach((subject) => {
        const lastModule = subject.modules[subject.modules.length - 1];
        if (lastModule) {
          const cleanModuleName = lastModule.title.replace(/^(module|unit|chapter)\b\s*\d*[:.-]?\s*/i, '');
          dayPlan.topics.push({
            id: `review-day-${d + 1}-${subject.id}-${Date.now()}`,
            title: `Revision: ${subject.name} - ${cleanModuleName}`,
            moduleId: lastModule.id,
            subjectId: subject.id,
            completed: false,
            completedAt: null,
            xp: 10,
            estimatedMinutes: 20,
            difficulty: "easy",
          });
        }
      });
    }
  }

  return dayPlans;
};

/**
 * Regenerates the remaining day plans when study days are missed.
 * It takes all remaining uncompleted topics and redistributes them over the remaining days,
 * starting from the active day index.
 */
export const regenerateRemainingJourney = (
  dayPlans: DayPlan[],
  activeDayIndex: number, // 0-based index of today (the day the user returned)
  simulatedTodayStr: string
): DayPlan[] => {
  const totalDays = dayPlans.length;
  if (activeDayIndex < 0 || activeDayIndex >= totalDays) return dayPlans;

  // 1. Gather all uncompleted topics from the entire journey
  const uncompletedTopics: Topic[] = [];
  
  const updatedPlans = dayPlans.map((dp, idx) => {
    const isPast = idx < activeDayIndex;
    
    // Separate completed and uncompleted topics
    const completedOnDay = dp.topics.filter((t) => t.completed);
    const uncompletedOnDay = dp.topics.filter((t) => !t.completed);
    
    // Add uncompleted topics to our rescheduling pool
    uncompletedTopics.push(...uncompletedOnDay.map(t => ({ ...t, completedAt: null })));
    
    if (isPast) {
      // Past days: keep ONLY completed topics. Remove uncompleted ones.
      return {
        ...dp,
        topics: completedOnDay,
        completed: completedOnDay.length > 0 && completedOnDay.every((t) => t.completed),
      };
    } else {
      // Active/Future days: clear their dates to offset from simulatedTodayStr,
      // and keep only early completed topics for now (rescheduled topics will be appended)
      const dOffset = idx - activeDayIndex;
      const targetDate = addDays(new Date(simulatedTodayStr), dOffset);
      return {
        ...dp,
        date: formatDateString(targetDate),
        topics: completedOnDay,
        completed: completedOnDay.length > 0 && completedOnDay.every((t) => t.completed),
      };
    }
  });

  const remainingTopicsCount = uncompletedTopics.length;
  const remainingDaysCount = totalDays - activeDayIndex;

  if (remainingTopicsCount === 0 || remainingDaysCount <= 0) {
    return updatedPlans;
  }

  // 2. Redistribute all uncompleted topics over active & future days
  if (remainingTopicsCount >= remainingDaysCount) {
    uncompletedTopics.forEach((topic, idx) => {
      const assignedDayOffset = Math.floor((idx * remainingDaysCount) / remainingTopicsCount);
      const targetDayIndex = activeDayIndex + assignedDayOffset;
      updatedPlans[targetDayIndex].topics.push(topic);
      updatedPlans[targetDayIndex].completed = false; // Contains uncompleted topic
    });
  } else {
    // If fewer remaining topics than remaining days, spread and add review days
    uncompletedTopics.forEach((topic, idx) => {
      const assignedDayOffset = Math.floor((idx * remainingDaysCount) / remainingTopicsCount);
      const targetDayIndex = activeDayIndex + assignedDayOffset;
      updatedPlans[targetDayIndex].topics.push(topic);
      updatedPlans[targetDayIndex].completed = false;
    });

    // Backfill empty days among current/future plans
    let lastModuleId = uncompletedTopics[0]?.moduleId || "default";
    for (let i = activeDayIndex; i < totalDays; i++) {
      const dayPlan = updatedPlans[i];
      if (dayPlan.topics.length > 0) {
        lastModuleId = dayPlan.topics[dayPlan.topics.length - 1].moduleId;
      } else {
        dayPlan.topics.push({
          id: `review-regen-day-${dayPlan.dayNumber}-${Date.now()}`,
          title: "Revision & Conceptual Review",
          moduleId: lastModuleId,
          subjectId: "",
          completed: false,
          completedAt: null,
          xp: 10,
          estimatedMinutes: 20,
          difficulty: "easy",
        });
        dayPlan.completed = false;
      }
    }
  }

  return updatedPlans;
};
