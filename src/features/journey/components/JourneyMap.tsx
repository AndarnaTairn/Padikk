import { motion } from "framer-motion";

import DayNode from "./DayNode";
import JourneyCompanionPanel from "./JourneyCompanionPanel";
import type { JourneyNode, JourneyPathSegments } from "../types";

interface JourneyMapProps {
  nodes: JourneyNode[];
  segments: JourneyPathSegments;
  totalHeight: number;
  svgWidth: number;
  onOpenDay: (dayNumber: number) => void;
  streak: number;
  remainingXp: number;
  progressPercent: number;
  completedTopics: number;
  totalTopics: number;
  remainingTopicsToday: number;
  isTodayComplete: boolean;
  activeDayNumber?: number;
}

export default function JourneyMap({
  nodes,
  segments,
  totalHeight,
  svgWidth,
  onOpenDay,
  streak,
  remainingXp,
  progressPercent,
  completedTopics,
  totalTopics,
  remainingTopicsToday,
  isTodayComplete,
  activeDayNumber,
}: JourneyMapProps) {
  return (
    <section className="relative overflow-hidden rounded-[32px] border border-border bg-[linear-gradient(180deg,rgba(79,70,229,0.08),transparent_22%),linear-gradient(180deg,var(--color-surface),var(--color-bg))] p-4 shadow-inner">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(var(--color-text-secondary) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />
      <div className="pointer-events-none absolute left-1/2 top-6 h-40 w-40 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-text-primary">
            Journey Trail
          </h2>
          <p className="text-xs text-text-secondary">
            Follow the winding path and unlock your next milestone.
          </p>
        </div>
        <div className="rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-primary">
          {nodes.length} days
        </div>
      </div>

      <div className="mb-4 xl:hidden">
        <JourneyCompanionPanel
          streak={streak}
          remainingXp={remainingXp}
          progressPercent={progressPercent}
          completedTopics={completedTopics}
          totalTopics={totalTopics}
          totalDays={nodes.length}
          activeDayNumber={activeDayNumber}
          remainingTopicsToday={remainingTopicsToday}
          isTodayComplete={isTodayComplete}
          compact
        />
      </div>

      <div className="relative overflow-visible rounded-[28px] border border-border/60 bg-bg/60 p-2">
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden xl:block xl:w-[236px]">
          <div className="pointer-events-auto absolute left-3 top-3 w-[204px]">
            <JourneyCompanionPanel
              streak={streak}
              remainingXp={remainingXp}
              progressPercent={progressPercent}
              completedTopics={completedTopics}
              totalTopics={totalTopics}
              totalDays={nodes.length}
              activeDayNumber={activeDayNumber}
              remainingTopicsToday={remainingTopicsToday}
              isTodayComplete={isTodayComplete}
            />
          </div>
        </div>

        <div className="relative flex min-h-[420px] flex-col items-center overflow-hidden rounded-[24px] border border-white/5 bg-black/8 p-2">
          <svg
            width="100%"
            height={totalHeight}
            viewBox={`0 0 ${svgWidth} ${totalHeight}`}
            className="absolute left-0 top-0"
          >
            {segments.upcoming.map((path, index) => (
              <path
                key={`upcoming-${index}`}
                d={path}
                fill="none"
                stroke="var(--color-border)"
                strokeWidth={8}
                strokeLinecap="round"
                strokeDasharray="12 10"
                opacity={0.9}
              />
            ))}
            {segments.completed.map((path, index) => (
              <motion.path
                key={`completed-${index}`}
                d={path}
                fill="none"
                stroke="url(#journey-progress-gradient)"
                strokeWidth={8}
                strokeLinecap="round"
                className="drop-shadow-[0_6px_18px_rgba(16,185,129,0.35)]"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.55, delay: index * 0.05, ease: "easeOut" }}
              />
            ))}
            <defs>
              <linearGradient id="journey-progress-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="45%" stopColor="#34d399" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
          </svg>

          <div className="relative w-full" style={{ height: totalHeight }}>
            {nodes.map((node, index) => (
              <DayNode
                key={node.dayNumber}
                node={node}
                index={index}
                onOpen={onOpenDay}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
