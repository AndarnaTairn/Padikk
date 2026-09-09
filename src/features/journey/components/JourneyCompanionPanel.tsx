import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Flame,
  Gift,
  GraduationCap,
  Mountain,
  Sparkles,
  Telescope,
  Trophy,
} from "lucide-react";

import BookwormMascot from "./BookwormMascot";
import type { WormMood } from "../types";

interface JourneyCompanionPanelProps {
  streak: number;
  remainingXp: number;
  progressPercent: number;
  completedTopics: number;
  totalTopics: number;
  totalDays: number;
  activeDayNumber?: number;
  remainingTopicsToday: number;
  isTodayComplete: boolean;
  compact?: boolean;
}

interface SideMilestone {
  day: number;
  label: string;
  icon: typeof Gift;
}

const COMPANION_MESSAGES = [
  "One topic today?",
  "You're doing great!",
  "Small steps every day.",
  "Knowledge grows one page at a time.",
  "Stay curious.",
];

const SIDE_MILESTONES: SideMilestone[] = [
  { day: 5, label: "Treasure Chest", icon: Gift },
  { day: 15, label: "Mountain Camp", icon: Mountain },
  { day: 30, label: "Castle Gate", icon: Trophy },
  { day: 45, label: "Observatory", icon: Telescope },
  { day: 60, label: "Graduation Peak", icon: GraduationCap },
];

const BADGE_STEPS = [
  { label: "Apprentice", percent: 20 },
  { label: "Scholar", percent: 40 },
  { label: "Pathfinder", percent: 60 },
  { label: "Archivist", percent: 80 },
  { label: "Mastery", percent: 100 },
];

function getCompanionMood(
  isTodayComplete: boolean,
  remainingTopicsToday: number,
  streak: number
): WormMood {
  if (isTodayComplete || (streak > 0 && streak % 5 === 0)) {
    return "cheer";
  }
  if (remainingTopicsToday === 0) {
    return "sleep";
  }
  if (remainingTopicsToday === 1) {
    return "wow";
  }
  return "read";
}

function getNextBadge(progressPercent: number) {
  return (
    BADGE_STEPS.find((badge) => progressPercent < badge.percent) ??
    BADGE_STEPS[BADGE_STEPS.length - 1]
  );
}

export default function JourneyCompanionPanel({
  streak,
  remainingXp,
  progressPercent,
  completedTopics,
  totalTopics,
  totalDays,
  activeDayNumber,
  remainingTopicsToday,
  isTodayComplete,
  compact = false,
}: JourneyCompanionPanelProps) {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const rotation = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % COMPANION_MESSAGES.length);
    }, 5600);

    return () => window.clearInterval(rotation);
  }, []);

  const mood = useMemo(
    () => getCompanionMood(isTodayComplete, remainingTopicsToday, streak),
    [isTodayComplete, remainingTopicsToday, streak]
  );

  const currentMessage = useMemo(
    () => COMPANION_MESSAGES[messageIndex],
    [messageIndex]
  );

  const todaysGoal = useMemo(() => {
    if (isTodayComplete) {
      return "All clear today";
    }
    return remainingTopicsToday <= 2
      ? `${Math.max(remainingTopicsToday, 1)} topic${
          remainingTopicsToday === 1 ? "" : "s"
        } left`
      : "2 topics today";
  }, [isTodayComplete, remainingTopicsToday]);

  const nextBadge = useMemo(() => getNextBadge(progressPercent), [progressPercent]);

  const badgeProgress = useMemo(() => {
    const previousStep = BADGE_STEPS
      .filter((badge) => badge.percent < nextBadge.percent)
      .slice(-1)[0];
    const floor = previousStep?.percent ?? 0;
    return Math.min(
      100,
      Math.max(0, ((progressPercent - floor) / Math.max(1, nextBadge.percent - floor)) * 100)
    );
  }, [nextBadge.percent, progressPercent]);

  const unlockedMilestones = useMemo(() => {
    const approximateCompletedDays =
      totalDays > 0 ? Math.round((progressPercent / 100) * totalDays) : 0;

    return SIDE_MILESTONES.map((milestone, index) => ({
      ...milestone,
      unlocked: approximateCompletedDays >= milestone.day,
      left: index % 2 === 0 ? 20 : 78,
      top: compact ? 16 + index * 28 : 18 + index * 42,
    }));
  }, [compact, progressPercent, totalDays]);

  const particles = useMemo(
    () =>
      Array.from({ length: compact ? 4 : 6 }, (_, index) => ({
        id: index,
        left: 12 + index * 14,
        top: 10 + (index % 3) * 18,
        delay: index * 0.35,
        duration: 4.5 + index * 0.25,
      })),
    [compact]
  );

  return (
    <div
      className={`relative overflow-hidden rounded-[24px] border border-white/8 bg-[linear-gradient(180deg,rgba(99,102,241,0.08),rgba(18,20,34,0.82)),radial-gradient(circle_at_top_left,rgba(139,92,246,0.18),transparent_42%)] shadow-[0_10px_22px_rgba(15,23,42,0.16)] ${
        compact ? "p-3" : "p-3.5"
      }`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_16%,rgba(167,139,250,0.10),transparent_22%),radial-gradient(circle_at_84%_4%,rgba(96,165,250,0.06),transparent_18%)]" />

      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="pointer-events-none absolute h-1 w-1 rounded-full bg-white/45 shadow-[0_0_10px_rgba(165,180,252,0.35)]"
          style={{ left: `${particle.left}%`, top: `${particle.top}%` }}
          animate={{ y: [0, -8, 0], opacity: [0.2, 0.75, 0.2], scale: [0.9, 1.2, 0.9] }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: "easeInOut",
          }}
        />
      ))}

      <div className="relative z-10">
        <div className={`flex flex-col items-center text-center ${compact ? "mb-2.5" : "mb-3"}`}>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-white/8 bg-white/4 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-indigo-100/75">
            <Sparkles className="h-3 w-3" />
            Companion
          </div>
          <motion.div
            initial={{ rotate: -8, opacity: 0, y: 8 }}
            animate={{ rotate: [0, 4, 0], opacity: 1, y: 0 }}
            transition={{ duration: 1.05, ease: "easeOut" }}
          >
            <BookwormMascot
              size={compact ? 56 : 64}
              mood={mood}
              message={currentMessage}
              messageTone={isTodayComplete ? "success" : streak > 0 ? "primary" : "warning"}
              align="center"
              animateFloat
            />
          </motion.div>
        </div>

        <div className="mb-3 rounded-2xl border border-white/8 bg-white/[0.04] p-3">
          <div className={`${compact ? "grid grid-cols-[1fr_auto] gap-3" : "flex items-center justify-between"}`}>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-100/60">
                Streak
              </div>
              <div className="mt-1 flex items-center gap-1.5 font-display text-lg font-bold text-white">
                <Flame className="h-4 w-4 text-amber-300" />
                {streak}d
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-100/60">
                Today
              </div>
              <div className="mt-1 text-sm font-semibold text-indigo-50">{todaysGoal}</div>
              <div className="text-[10px] text-indigo-100/58">{remainingXp} XP left</div>
            </div>
          </div>
        </div>

        <div className="mb-3 rounded-2xl border border-white/8 bg-black/10 px-3 py-2.5">
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-100/60">
            Next badge
          </div>
          <div className="relative h-1.5 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-fuchsia-300 to-sky-300"
              initial={{ width: 0 }}
              animate={{ width: `${badgeProgress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <div className="mt-2 flex items-end justify-between">
            <span className="text-lg font-bold text-white">{Math.round(badgeProgress)}%</span>
            <div className="text-right">
              <div className="text-xs font-semibold text-indigo-50">{nextBadge.label}</div>
              <div className="text-[10px] text-indigo-100/55">
                {completedTopics}/{totalTopics}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/6 bg-black/8 px-3 py-2.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-100/58">
              Side journey
            </span>
            <span className="text-[10px] text-indigo-100/48">Day {activeDayNumber ?? 1}</span>
          </div>

          <div className={`relative ${compact ? "h-[160px]" : "h-[232px]"}`}>
            <svg
              viewBox={compact ? "0 0 140 160" : "0 0 140 232"}
              className="absolute inset-0 h-full w-full"
            >
              <path
                d={
                  compact
                    ? "M42 16 C24 34, 28 54, 46 70 S82 98, 66 120 S40 142, 72 150"
                    : "M42 18 C20 42, 26 64, 48 84 S86 118, 66 144 S34 182, 72 214"
                }
                fill="none"
                stroke="rgba(191,219,254,0.24)"
                strokeWidth="2"
                strokeDasharray="3 7"
                strokeLinecap="round"
              />
            </svg>

            {unlockedMilestones.map((milestone, index) => {
              const Icon = milestone.icon;
              return (
                <motion.div
                  key={milestone.day}
                  className={`absolute flex items-center gap-2 text-[11px] ${
                    milestone.unlocked ? "text-emerald-100" : "text-indigo-100/55"
                  }`}
                  style={{
                    left: `${milestone.left}px`,
                    top: `${milestone.top}px`,
                  }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 * index }}
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                      milestone.unlocked
                        ? "border-emerald-300/24 bg-emerald-300/12"
                        : "border-white/10 bg-white/[0.04]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                      Day {milestone.day}
                    </div>
                    {!compact ? (
                      <div className="text-[10px] opacity-70">{milestone.label}</div>
                    ) : null}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
