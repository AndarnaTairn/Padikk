import { motion } from "framer-motion";
import { Flame, Sparkles, Zap } from "lucide-react";

interface StatsBarProps {
  streak: number;
  totalXP: number;
  progressPercent: number;
  completedTopics: number;
  totalTopics: number;
}

export default function StatsBar({
  streak,
  totalXP,
  progressPercent,
  completedTopics,
  totalTopics,
}: StatsBarProps) {
  return (
    <div className="mb-6 rounded-2xl border border-border bg-surface/90 p-4 shadow-sm backdrop-blur">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-bg/70 p-3">
          <div className="mb-2 flex items-center gap-2 text-text-muted">
            <motion.div
              animate={streak > 0 ? { scale: [1, 1.18, 1] } : {}}
              transition={{ duration: 1.6, repeat: Infinity }}
            >
              <Flame
                className={`h-4 w-4 ${streak > 0 ? "fill-amber-500 text-amber-500" : "text-text-muted"}`}
              />
            </motion.div>
            <span className="text-[11px] font-semibold uppercase tracking-wide">
              Streak
            </span>
          </div>
          <div className="font-display text-lg font-extrabold text-text-primary">
            {streak}d
          </div>
        </div>

        <div className="rounded-2xl bg-bg/70 p-3">
          <div className="mb-2 flex items-center gap-2 text-text-muted">
            <Zap className="h-4 w-4 fill-indigo-500 text-indigo-500" />
            <span className="text-[11px] font-semibold uppercase tracking-wide">
              Total XP
            </span>
          </div>
          <motion.div
            key={totalXP}
            className="font-display text-lg font-extrabold text-text-primary"
            initial={{ scale: 1.15, color: "#fbbf24" }}
            animate={{ scale: 1, color: "var(--color-text-primary)" }}
            transition={{ duration: 0.45 }}
          >
            {totalXP}
          </motion.div>
        </div>

        <div className="rounded-2xl bg-bg/70 p-3">
          <div className="mb-2 flex items-center gap-2 text-text-muted">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-[11px] font-semibold uppercase tracking-wide">
              Progress
            </span>
          </div>
          <div className="font-display text-lg font-extrabold text-text-primary">
            {progressPercent}%
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-border">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary via-secondary to-indigo-400"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
          <motion.div
            className="absolute inset-y-0 w-10 -skew-x-12 bg-white/35"
            animate={{ x: ["-120%", "420%"] }}
            transition={{
              duration: 2.3,
              repeat: Infinity,
              repeatDelay: 2.4,
              ease: "easeInOut",
            }}
          />
        </div>
        <div className="min-w-fit text-right">
          <div className="text-xs font-bold text-text-primary">
            {completedTopics}/{totalTopics}
          </div>
          <div className="text-[10px] text-text-muted">topics</div>
        </div>
      </div>
    </div>
  );
}
