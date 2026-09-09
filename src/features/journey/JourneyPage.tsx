import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

import { useJourney } from "../../shared/context/JourneyContext";
import type { DayPlan, JourneyState } from "../../shared/types";
import { formatDateString } from "../../shared/services/planner/journeyPlanner";

import CelebrationModal from "./components/CelebrationModal";
import DayDetailsModal from "./components/DayDetailsModal";
import DeveloperMenu from "./components/DeveloperMenu";
import JourneyHeader from "./components/JourneyHeader";
import JourneyMap from "./components/JourneyMap";
import MissedDaysModal from "./components/MissedDaysModal";
import StatsBar from "./components/StatsBar";
import TodayQuestCard from "./components/TodayQuestCard";
import XpBurst from "./components/XpBurst";
import BookwormMascot from "./components/BookwormMascot";

import type { JourneyNode, JourneyNodeKind, JourneyPathSegments } from "./types";

const SVG_WIDTH = 480;
const NODE_SPACING_Y = 124;
const START_Y = 92;
const CENTER_X = SVG_WIDTH / 2;
const PRIMARY_AMPLITUDE = 92;
const SECONDARY_AMPLITUDE = 26;
const PRIMARY_FREQUENCY = 0.78;
const SECONDARY_FREQUENCY = 1.45;
const WORM_MESSAGES = [
  "Keep it up!",
  "You're on fire!",
  "Smashing it!",
  "Great work!",
  "Almost there!",
  "Stay focused!",
  "Legend in progress!",
];

interface JourneyDerivedState {
  todayStr: string;
  activeDayPlan: DayPlan | null;
  totalTopics: number;
  progressPercent: number;
  title: string;
  subtitle: string;
  totalHeight: number;
  activeDayRewardXp: number;
  nodes: JourneyNode[];
  segments: JourneyPathSegments;
}

function getJourneyNodeKind(dayNumber: number): JourneyNodeKind {
  if (dayNumber === 1) {
    return "start";
  }
  if (dayNumber % 10 === 0) {
    return "trophy";
  }
  if (dayNumber % 7 === 0) {
    return "chest";
  }
  if (dayNumber % 5 === 0) {
    return "milestone";
  }
  return "standard";
}

function buildJourneyDerivedState(journey: JourneyState, todayStr: string): JourneyDerivedState {
  const activeDayPlan =
    journey.dayPlans.find((dayPlan) => dayPlan.date === todayStr) ??
    journey.dayPlans.find((dayPlan) => !dayPlan.completed) ??
    journey.dayPlans[journey.dayPlans.length - 1] ??
    null;

  const totalTopics = journey.dayPlans.reduce(
    (sum, dayPlan) => sum + dayPlan.topics.length,
    0
  );
  const progressPercent =
    totalTopics > 0 ? Math.round((journey.completedTopics / totalTopics) * 100) : 0;

  const title =
    journey.subjects.length > 1
      ? `Semester: ${journey.subjects.map((subject) => subject.name).join(", ")}`
      : journey.subjects.length > 0
        ? `Syllabus: ${journey.subjects[0].name}`
        : "Your Study Journey";

  const subtitle = activeDayPlan
    ? activeDayPlan.completed
      ? "You cleared today's quest. Explore the trail and get ready for the next milestone."
      : `Day ${activeDayPlan.dayNumber} is ready with ${activeDayPlan.topics.length} study ${activeDayPlan.topics.length === 1 ? "topic" : "topics"}.`
    : "Every completed topic pushes you deeper into the adventure.";

  const activeDayNumber = activeDayPlan?.dayNumber ?? 1;
  const mascotDayNumbers = new Set<number>([
    1,
    activeDayNumber,
    ...journey.dayPlans
      .filter((dayPlan) => dayPlan.dayNumber % 6 === 0)
      .map((dayPlan) => dayPlan.dayNumber),
  ]);

  const nodes = journey.dayPlans.map<JourneyNode>((dayPlan, index) => {
    const waveOffset =
      Math.sin(index * PRIMARY_FREQUENCY) * PRIMARY_AMPLITUDE +
      Math.sin(index * SECONDARY_FREQUENCY) * SECONDARY_AMPLITUDE;
    const x = CENTER_X + waveOffset;
    const y = index * NODE_SPACING_Y + START_Y;
    const isToday = dayPlan.dayNumber === activeDayNumber;
    const isMissed = !dayPlan.completed && dayPlan.dayNumber < activeDayNumber;
    const state = dayPlan.completed
      ? "completed"
      : isToday
        ? "today"
        : isMissed
          ? "missed"
          : "locked";

    return {
      ...dayPlan,
      x,
      y,
      state,
      kind: getJourneyNodeKind(dayPlan.dayNumber),
      isMissed,
      hasMascot: mascotDayNumbers.has(dayPlan.dayNumber),
      mascotMood: isToday ? "cheer" : dayPlan.completed ? "idle" : isMissed ? "wow" : "sleep",
      mascotMessage: isToday
        ? WORM_MESSAGES[dayPlan.dayNumber % WORM_MESSAGES.length]
        : isMissed
          ? "Catch up!"
          : dayPlan.dayNumber % 10 === 0
            ? "Big milestone!"
            : undefined,
      mapProgress:
        totalTopics > 0
          ? Math.round(
              (journey.dayPlans
                .slice(0, index + 1)
                .reduce((sum, plan) => sum + plan.topics.filter((topic) => topic.completed).length, 0) /
                totalTopics) *
                100
            )
          : 0,
    };
  });

  const segments = nodes.reduce<JourneyPathSegments>(
    (acc, node, index) => {
      const nextNode = nodes[index + 1];
      if (!nextNode) {
        return acc;
      }

      const controlPointY = (node.y + nextNode.y) / 2;
      const controlOffset = (nextNode.x - node.x) * 0.24;
      const path = `M ${node.x} ${node.y} C ${node.x + controlOffset} ${controlPointY}, ${nextNode.x - controlOffset} ${controlPointY}, ${nextNode.x} ${nextNode.y}`;

      if (node.completed && nextNode.dayNumber <= activeDayNumber) {
        acc.completed.push(path);
      } else {
        acc.upcoming.push(path);
      }
      return acc;
    },
    { completed: [], upcoming: [] }
  );

  return {
    todayStr,
    activeDayPlan,
    totalTopics,
    progressPercent,
    title,
    subtitle,
    totalHeight: journey.dayPlans.length * NODE_SPACING_Y + 140,
    activeDayRewardXp: activeDayPlan?.topics.reduce((sum, topic) => sum + topic.xp, 0) ?? 0,
    nodes,
    segments,
  };
}

export default function JourneyPage() {
  const navigate = useNavigate();
  const {
    journey,
    isLoading,
    showMissedDaysPrompt,
    missedDaysCount,
    completeTopic,
    resumeOriginalPlan,
    regenerateRemainingPlan,
    simulateNextDay,
    simulate7Days,
    resetSimulatedDate,
  } = useJourney();

  const [celebratedDayNumber, setCelebratedDayNumber] = useState<number | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [selectedDayNumber, setSelectedDayNumber] = useState<number | null>(null);
  const [devClicks, setDevClicks] = useState(0);
  const [devMenuOpen, setDevMenuOpen] = useState(false);
  const [xpBurst, setXpBurst] = useState<{ xp: number; key: number } | null>(null);

  useEffect(() => {
    if (!isLoading && !journey) {
      navigate("/onboarding", { replace: true });
    }
  }, [journey, isLoading, navigate]);

  const todayStr = journey?.currentSimulatedDate || formatDateString(new Date());

  const derived = useMemo(
    () => (journey ? buildJourneyDerivedState(journey, todayStr) : null),
    [journey, todayStr]
  );

  const selectedDayPlan = useMemo(
    () =>
      selectedDayNumber && journey
        ? journey.dayPlans.find((dayPlan) => dayPlan.dayNumber === selectedDayNumber) ?? null
        : null,
    [journey, selectedDayNumber]
  );

  if (isLoading || !journey || !derived) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <div className="flex flex-col items-center gap-3">
          <BookwormMascot size={60} mood="read" animateFloat />
          <span className="text-sm font-medium text-text-secondary">
            Loading your journey...
          </span>
        </div>
      </div>
    );
  }

  const handleToggleTopic = (topicId: string, currentlyCompleted: boolean) => {
    if (!derived.activeDayPlan) {
      return;
    }

    const targetStatus = !currentlyCompleted;
    const otherTopics = derived.activeDayPlan.topics.filter((topic) => topic.id !== topicId);
    const wouldBeComplete =
      targetStatus &&
      (otherTopics.length === 0 || otherTopics.every((topic) => topic.completed));

    if (targetStatus) {
      const topic = derived.activeDayPlan.topics.find((item) => item.id === topicId);
      if (topic) {
        setXpBurst({ xp: topic.xp, key: Date.now() });
      }
    }

    completeTopic(derived.activeDayPlan.dayNumber, topicId, targetStatus);

    if (wouldBeComplete) {
      setCelebratedDayNumber(derived.activeDayPlan.dayNumber);
      window.setTimeout(() => setShowCelebration(true), 500);
    }
  };

  const handleVersionClick = () => {
    const nextClickCount = devClicks + 1;
    setDevClicks(nextClickCount);
    if (nextClickCount >= 7) {
      setDevMenuOpen(true);
      setDevClicks(0);
    }
  };

  const remainingXp =
    derived.activeDayPlan?.topics.reduce(
      (sum, topic) => sum + (topic.completed ? 0 : topic.xp),
      0
    ) ?? 0;

  const remainingTopicsToday =
    derived.activeDayPlan?.topics.filter((topic) => !topic.completed).length ?? 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6">
      <AnimatePresence>
        {xpBurst ? (
          <XpBurst key={xpBurst.key} xp={xpBurst.xp} onDone={() => setXpBurst(null)} />
        ) : null}
      </AnimatePresence>

      <div className="mx-auto max-w-md xl:max-w-none">
        <JourneyHeader title={derived.title} subtitle={derived.subtitle} />
      </div>

      <div className="mx-auto max-w-md xl:max-w-none">
        <StatsBar
          streak={journey.streak}
          totalXP={journey.totalXP}
          progressPercent={derived.progressPercent}
          completedTopics={journey.completedTopics}
          totalTopics={derived.totalTopics}
        />
      </div>

      <div className="mx-auto max-w-md xl:max-w-none">
        {derived.activeDayPlan ? (
          <TodayQuestCard
            dayPlan={derived.activeDayPlan}
            subjects={journey.subjects}
            onToggleTopic={handleToggleTopic}
          />
        ) : null}
      </div>

      <JourneyMap
        nodes={derived.nodes}
        segments={derived.segments}
        totalHeight={derived.totalHeight}
        svgWidth={SVG_WIDTH}
        onOpenDay={setSelectedDayNumber}
        streak={journey.streak}
        remainingXp={remainingXp}
        progressPercent={derived.progressPercent}
        completedTopics={journey.completedTopics}
        totalTopics={derived.totalTopics}
        remainingTopicsToday={remainingTopicsToday}
        isTodayComplete={derived.activeDayPlan?.completed ?? false}
        activeDayNumber={derived.activeDayPlan?.dayNumber}
      />

      <div className="mt-8 flex justify-center">
        <button
          onClick={handleVersionClick}
          className="select-none text-[10px] font-mono text-text-muted hover:text-text-secondary"
        >
          Padikk v1.0.0
        </button>
      </div>

      <AnimatePresence>
        {selectedDayPlan ? (
          <DayDetailsModal
            dayPlan={selectedDayPlan}
            isToday={selectedDayPlan.dayNumber === derived.activeDayPlan?.dayNumber}
            onClose={() => setSelectedDayNumber(null)}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        <DeveloperMenu
          open={devMenuOpen}
          todayStr={derived.todayStr}
          activeDayNumber={derived.activeDayPlan?.dayNumber}
          streak={journey.streak}
          lastActiveDate={journey.lastActiveDate}
          onClose={() => setDevMenuOpen(false)}
          onNextDay={simulateNextDay}
          onNextWeek={simulate7Days}
          onResetDate={resetSimulatedDate}
        />
      </AnimatePresence>

      <AnimatePresence>
        <MissedDaysModal
          open={showMissedDaysPrompt}
          missedDaysCount={missedDaysCount}
          onRegenerate={regenerateRemainingPlan}
          onResume={resumeOriginalPlan}
        />
      </AnimatePresence>

      <AnimatePresence>
        <CelebrationModal
          open={showCelebration}
          dayNumber={celebratedDayNumber}
          xpEarned={derived.activeDayRewardXp}
          streak={journey.streak}
          onClose={() => {
            setShowCelebration(false);
            setCelebratedDayNumber(null);
          }}
        />
      </AnimatePresence>
    </div>
  );
}
