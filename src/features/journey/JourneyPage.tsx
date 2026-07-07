import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  Check,
  Flame,
  Play,
  RotateCcw,
  Terminal,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";

import { useJourney } from "../../shared/context/JourneyContext";
import { formatDateString } from "../../shared/services/planner/journeyPlanner";

function JourneyPage() {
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

  useEffect(() => {
    if (!isLoading && !journey) {
      navigate("/onboarding", { replace: true });
    }
  }, [journey, isLoading, navigate]);

  const [celebratedDayNumber, setCelebratedDayNumber] = useState<number | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [selectedDayDetails, setSelectedDayDetails] = useState<number | null>(null);
  const [devClicks, setDevClicks] = useState(0);
  const [devMenuOpen, setDevMenuOpen] = useState(false);

  const detailCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        detailCardRef.current &&
        !detailCardRef.current.contains(event.target as Node)
      ) {
        setSelectedDayDetails(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  if (isLoading || !journey) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <span className="text-sm font-medium text-text-secondary">
            Loading your journey...
          </span>
        </div>
      </div>
    );
  }

  const todayStr = journey.currentSimulatedDate || formatDateString(new Date());
  let activeDayPlan = journey.dayPlans.find((dayPlan) => dayPlan.date === todayStr);

  if (!activeDayPlan) {
    activeDayPlan =
      journey.dayPlans.find((dayPlan) => !dayPlan.completed) ||
      journey.dayPlans[journey.dayPlans.length - 1];
  }

  const totalTopics = journey.dayPlans.flatMap((day) => day.topics).length;
  const progressPercent =
    totalTopics > 0 ? Math.round((journey.completedTopics / totalTopics) * 100) : 0;

  const handleToggleTopic = (topicId: string, currentlyCompleted: boolean) => {
    if (!activeDayPlan) return;

    const targetStatus = !currentlyCompleted;
    const otherTopics = activeDayPlan.topics.filter((topic) => topic.id !== topicId);
    const wouldBeComplete =
      targetStatus &&
      (otherTopics.length === 0 || otherTopics.every((topic) => topic.completed));

    completeTopic(activeDayPlan.dayNumber, topicId, targetStatus);

    if (wouldBeComplete) {
      setCelebratedDayNumber(activeDayPlan.dayNumber);
      setTimeout(() => {
        setShowCelebration(true);
      }, 500);
    }
  };

  const handleVersionClick = () => {
    const nextCount = devClicks + 1;
    setDevClicks(nextCount);
    if (nextCount >= 7) {
      setDevMenuOpen(true);
      setDevClicks(0);
    }
  };

  const nodeSpacingY = 120;
  const startY = 80;
  const svgWidth = 480;
  const centerX = svgWidth / 2;
  const amplitudeX = 90;
  const frequencyX = 0.8;

  const nodes = journey.dayPlans.map((dayPlan, idx) => {
    const x = centerX + Math.sin(idx * frequencyX) * amplitudeX;
    const y = idx * nodeSpacingY + startY;
    const state: "completed" | "today" | "locked" =
      dayPlan.completed
        ? "completed"
        : dayPlan.dayNumber === activeDayPlan?.dayNumber
          ? "today"
          : "locked";

    return {
      ...dayPlan,
      x,
      y,
      state,
    };
  });

  const totalHeight = journey.dayPlans.length * nodeSpacingY + 120;
  const completedSegments: string[] = [];
  const lockedSegments: string[] = [];

  for (let i = 0; i < nodes.length - 1; i++) {
    const first = nodes[i];
    const second = nodes[i + 1];
    const cpY = (first.y + second.y) / 2;
    const pathD = `M ${first.x} ${first.y} C ${first.x} ${cpY}, ${second.x} ${cpY}, ${second.x} ${second.y}`;

    if (first.completed && second.dayNumber <= (activeDayPlan?.dayNumber || 1)) {
      completedSegments.push(pathD);
    } else {
      lockedSegments.push(pathD);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-24 pt-6">
      <div className="mb-6 flex items-center justify-between rounded-xl border border-border bg-surface p-4 shadow-sm">
        <div className="flex items-center gap-1.5" title="Study Streak">
          <Flame
            className={`h-5 w-5 ${
              journey.streak > 0
                ? "animate-pulse fill-amber-500 text-amber-500"
                : "text-text-muted"
            }`}
          />
          <span className="font-display text-base font-bold text-text-primary">
            {journey.streak}d
          </span>
        </div>

        <div className="flex items-center gap-1.5" title="XP Earned">
          <Zap className="h-5 w-5 fill-indigo-500 text-indigo-500" />
          <span className="font-display text-base font-bold text-text-primary">
            {journey.totalXP} XP
          </span>
        </div>

        <div className="flex max-w-[200px] flex-1 items-center gap-3 pl-4">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-border">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-secondary"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <span className="whitespace-nowrap font-display text-xs font-bold text-text-primary">
            {progressPercent}%
          </span>
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-1.5 text-left">
        <h2 className="font-display text-xl font-bold tracking-tight text-text-primary">
          {journey.subjects && journey.subjects.length > 1
            ? `Semester: ${journey.subjects.map((subject) => subject.name).join(", ")}`
            : journey.subjects && journey.subjects.length > 0
              ? `Syllabus: ${journey.subjects[0]?.name}`
              : "Your Study Journey"}
        </h2>
        <p className="text-xs text-text-secondary">
          {journey.completedTopics} of {totalTopics} topics completed. Keep learning!
        </p>
      </div>

      {activeDayPlan && (
        <div className="relative mb-8 overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <div className="absolute left-0 right-0 top-0 h-1.5 bg-gradient-to-r from-primary to-secondary" />

          <div className="mb-3 flex items-center justify-between">
            <span className="font-display text-sm font-bold uppercase tracking-wider text-primary">
              Today's Quest (Day {activeDayPlan.dayNumber})
            </span>
            {activeDayPlan.completed ? (
              <span className="flex items-center gap-1 text-xs font-bold text-success">
                <Check className="h-4 w-4 stroke-[3px]" /> Quest Complete!
              </span>
            ) : (
              <span className="text-xs text-text-muted">
                +
                {activeDayPlan.topics.reduce(
                  (acc, topic) => acc + (topic.completed ? 0 : topic.xp),
                  0
                )}{" "}
                XP Available
              </span>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {activeDayPlan.topics.map((topic) => (
              <motion.div
                key={topic.id}
                className={`flex items-start gap-3 rounded-xl border p-3 transition-all ${
                  topic.completed
                    ? "border-success-light bg-success-light/10"
                    : "border-border bg-bg/50 hover:bg-bg"
                }`}
                whileHover={{ scale: 1.01 }}
              >
                <button
                  onClick={() => handleToggleTopic(topic.id, topic.completed)}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-all ${
                    topic.completed
                      ? "border-success bg-success text-white"
                      : "border-text-muted bg-surface hover:border-primary"
                  }`}
                >
                  {topic.completed && <Check className="h-3.5 w-3.5 stroke-[3px]" />}
                </button>

                <div className="flex flex-col text-left">
                  <span
                    className={`text-sm font-medium ${
                      topic.completed
                        ? "line-through text-text-muted"
                        : "text-text-primary"
                    }`}
                  >
                    {topic.title}
                  </span>

                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    {journey.subjects && journey.subjects.length > 1 && (
                      <span className="rounded-sm bg-primary/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary">
                        {journey.subjects.find((subject) => subject.id === topic.subjectId)?.name ||
                          "Unknown"}
                      </span>
                    )}
                    <span
                      className={`rounded-sm px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        topic.difficulty === "easy"
                          ? "bg-success-light/20 text-success"
                          : topic.difficulty === "hard"
                            ? "bg-error-light/20 text-error"
                            : "bg-warning-light/20 text-warning"
                      }`}
                    >
                      {topic.difficulty}
                    </span>
                    <span className="text-[10px] text-text-muted">
                      {topic.estimatedMinutes} mins
                    </span>
                    <span className="text-[10px] font-semibold text-primary">
                      +{topic.xp} XP
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="relative flex min-h-[400px] flex-col items-center overflow-hidden rounded-3xl border border-border bg-bg p-4 shadow-inner">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(var(--color-text-secondary) 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        />

        <svg
          width="100%"
          height={totalHeight}
          viewBox={`0 0 ${svgWidth} ${totalHeight}`}
          className="absolute left-0 top-0"
        >
          {lockedSegments.map((path, idx) => (
            <path
              key={`locked-${idx}`}
              d={path}
              fill="none"
              stroke="var(--color-border)"
              strokeWidth={6}
              strokeLinecap="round"
            />
          ))}

          {completedSegments.map((path, idx) => (
            <path
              key={`completed-${idx}`}
              d={path}
              fill="none"
              stroke="var(--color-success)"
              strokeWidth={6}
              strokeLinecap="round"
              className="drop-shadow-[0_2px_4px_var(--color-success)]"
            />
          ))}
        </svg>

        <div className="relative w-full" style={{ height: totalHeight }}>
          {nodes.map((node) => {
            const isToday = node.dayNumber === activeDayPlan?.dayNumber;
            const isCompleted = node.completed;
            const isMissed =
              !node.completed && node.dayNumber < (activeDayPlan?.dayNumber || 1);

            return (
              <div
                key={node.dayNumber}
                className="absolute -translate-x-1/2 -translate-y-1/2 transform"
                style={{ left: node.x, top: node.y }}
              >
                <div className="relative">
                  {isToday && (
                    <div className="pointer-events-none absolute -inset-3 animate-ping rounded-full bg-primary/20" />
                  )}

                  <button
                    onClick={() => setSelectedDayDetails(node.dayNumber)}
                    className={`flex h-12 w-12 items-center justify-center rounded-full border font-display text-sm font-bold shadow-sm transition-all hover:scale-105 ${
                      isCompleted
                        ? "border-success bg-success text-white drop-shadow-[0_0_8px_rgba(16,185,129,0.4)]"
                        : isToday
                          ? "scale-110 border-primary bg-gradient-to-br from-primary to-secondary text-white drop-shadow-[0_0_12px_rgba(99,102,241,0.5)]"
                          : isMissed
                            ? "border-error/50 bg-surface text-error hover:border-error"
                            : "border-border bg-surface text-text-muted"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-5 w-5 stroke-[3.5px]" />
                    ) : isMissed ? (
                      <span className="text-xs">!</span>
                    ) : (
                      node.dayNumber
                    )}
                  </button>

                  {node.dayNumber === 1 && (
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 transform whitespace-nowrap rounded-sm bg-secondary px-1.5 py-0.5 text-[9px] font-bold uppercase text-white shadow-sm">
                      Start
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <AnimatePresence>
          {selectedDayDetails && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
              <motion.div
                ref={detailCardRef}
                className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5 text-left shadow-xl"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                {(() => {
                  const day = journey.dayPlans.find(
                    (dayPlan) => dayPlan.dayNumber === selectedDayDetails
                  );
                  if (!day) return null;

                  const isCompleted = day.completed;
                  const isToday = day.dayNumber === activeDayPlan?.dayNumber;

                  return (
                    <>
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="font-display text-base font-bold text-text-primary">
                          Day {day.dayNumber} Assignment
                        </h3>
                        <button
                          onClick={() => setSelectedDayDetails(null)}
                          className="rounded-full p-1 text-text-muted hover:bg-bg hover:text-text-primary"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mb-3 text-xs text-text-secondary">
                        Planned Date:{" "}
                        <span className="font-semibold">{day.date}</span>
                      </p>

                      <div className="flex flex-col gap-2">
                        {day.topics.map((topic) => (
                          <div
                            key={topic.id}
                            className="flex items-center gap-2 rounded-lg border border-border bg-bg/30 p-2.5"
                          >
                            <div
                              className={`flex h-4 w-4 items-center justify-center rounded-full ${
                                topic.completed
                                  ? "bg-success text-white"
                                  : "border border-text-muted"
                              }`}
                            >
                              {topic.completed && (
                                <Check className="h-2.5 w-2.5 stroke-[3px]" />
                              )}
                            </div>
                            <div className="flex flex-col">
                              <span
                                className={`text-xs font-medium ${
                                  topic.completed
                                    ? "line-through text-text-muted"
                                    : "text-text-primary"
                                }`}
                              >
                                {topic.title}
                              </span>
                              <span className="mt-0.5 text-[9px] text-text-muted">
                                {topic.difficulty} | {topic.estimatedMinutes}m | +{topic.xp} XP
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {isToday && !isCompleted && (
                        <button
                          onClick={() => setSelectedDayDetails(null)}
                          className="btn btn-primary mt-4 flex w-full items-center justify-center gap-2 py-2 text-xs"
                        >
                          <Play className="h-3 w-3 fill-white" />
                          Study Today's Topics
                        </button>
                      )}
                    </>
                  );
                })()}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 flex justify-center">
        <button
          onClick={handleVersionClick}
          className="select-none text-[10px] font-mono text-text-muted hover:text-text-secondary"
        >
          Padikk v1.0.0
        </button>
      </div>

      <AnimatePresence>
        {devMenuOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
            <motion.div
              className="w-full max-w-md rounded-t-3xl border-t border-border bg-surface p-6 text-left shadow-2xl"
              initial={{ translateY: "100%" }}
              animate={{ translateY: 0 }}
              exit={{ translateY: "100%" }}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-error">
                  <Terminal className="h-5 w-5" />
                  <h3 className="font-display text-base font-bold text-text-primary">
                    Developer Control Room
                  </h3>
                </div>
                <button
                  onClick={() => setDevMenuOpen(false)}
                  className="rounded-full p-1 text-text-muted hover:bg-bg hover:text-text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mb-4 flex flex-col gap-1 rounded-xl bg-bg p-3 font-mono text-[11px] text-text-secondary">
                <div>
                  Simulated Today:{" "}
                  <span className="font-bold text-primary">{todayStr}</span>
                </div>
                <div>
                  Active Day Index:{" "}
                  <span className="font-bold">
                    {activeDayPlan ? activeDayPlan.dayNumber - 1 : "n/a"} (Day{" "}
                    {activeDayPlan?.dayNumber})
                  </span>
                </div>
                <div>
                  Streak:{" "}
                  <span className="font-bold text-amber-600">
                    {journey.streak} days
                  </span>
                </div>
                <div>
                  Last Active Date:{" "}
                  <span className="font-bold">{journey.lastActiveDate || "null"}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={simulateNextDay}
                  className="btn btn-outline flex items-center justify-between py-2.5 text-xs"
                >
                  <span>Skip Forward 1 Day</span>
                  <span className="font-mono text-[10px] text-text-muted">
                    +24 hours
                  </span>
                </button>

                <button
                  onClick={simulate7Days}
                  className="btn btn-outline flex items-center justify-between py-2.5 text-xs"
                >
                  <span>Skip Forward 7 Days</span>
                  <span className="font-mono text-[10px] text-text-muted">
                    +168 hours
                  </span>
                </button>

                <button
                  onClick={resetSimulatedDate}
                  className="btn btn-ghost flex justify-center gap-1 py-2 text-xs font-semibold text-error"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset Date Override
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showMissedDaysPrompt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <motion.div
              className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 text-center shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              role="alertdialog"
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-error-light/30 text-error">
                <TrendingUp className="h-6 w-6 rotate-90" />
              </div>

              <h3 className="font-display text-lg font-bold text-text-primary">
                You missed {missedDaysCount} study{" "}
                {missedDaysCount === 1 ? "day" : "days"}!
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                Consistency is hard, but don't worry. You can choose to stick with
                your original scheduled dates or redistribute your remaining topics
                across the days you have left.
              </p>

              <div className="mt-6 flex flex-col gap-2">
                <button
                  onClick={regenerateRemainingPlan}
                  className="btn btn-primary py-2.5 text-xs"
                >
                  Regenerate Remaining Journey
                </button>

                <button
                  onClick={resumeOriginalPlan}
                  className="btn btn-outline py-2.5 text-xs"
                >
                  Resume Original Plan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCelebration && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-primary to-secondary px-6 text-center text-white">
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="relative mb-6"
            >
              <div className="absolute -inset-4 animate-ping rounded-full bg-white/20" />
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-primary shadow-xl">
                <Award className="h-10 w-10 animate-float" />
              </div>
            </motion.div>

            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="font-display text-3xl font-extrabold tracking-tight text-white"
            >
              Quest Complete!
            </motion.h1>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-2 text-sm text-white/80"
            >
              You completed Day {celebratedDayNumber} topics of your study journey!
            </motion.p>

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-6 flex items-center gap-1.5 rounded-full bg-white/20 px-4 py-2 font-display text-sm font-bold backdrop-blur-md"
            >
              <Zap className="h-4 w-4 fill-white" />
              <span>
                +{activeDayPlan?.topics.reduce((acc, topic) => acc + topic.xp, 0)} XP
                Earned
              </span>
            </motion.div>

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-3 flex items-center gap-1.5 rounded-full bg-amber-500/30 px-4 py-2 font-display text-sm font-bold text-amber-200 backdrop-blur-md"
            >
              <Flame className="h-4 w-4 fill-amber-300" />
              <span>Streak Continued!</span>
            </motion.div>

            <motion.button
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              onClick={() => {
                setShowCelebration(false);
                setCelebratedDayNumber(null);
              }}
              className="btn mt-12 w-full max-w-xs bg-white text-sm font-bold text-primary shadow-lg hover:bg-white/90 active:scale-[0.98]"
            >
              Continue Journey
            </motion.button>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default JourneyPage;
