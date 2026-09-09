import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock3, Sparkles, Target, Zap } from "lucide-react";

import type { DayPlan, Subject } from "../../../shared/types";
import BookwormMascot from "./BookwormMascot";

interface TodayQuestCardProps {
  dayPlan: DayPlan;
  subjects: Subject[];
  onToggleTopic: (topicId: string, completed: boolean) => void;
}

export default function TodayQuestCard({
  dayPlan,
  subjects,
  onToggleTopic,
}: TodayQuestCardProps) {
  const totalTopics = dayPlan.topics.length;
  const completedTopics = dayPlan.topics.filter((topic) => topic.completed).length;
  const remainingXp = dayPlan.topics.reduce(
    (sum, topic) => sum + (topic.completed ? 0 : topic.xp),
    0
  );
  const estimatedMinutes = dayPlan.topics.reduce(
    (sum, topic) => sum + (topic.completed ? 0 : topic.estimatedMinutes),
    0
  );
  const progressPercent =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const heroMessage = dayPlan.completed
    ? "Quest complete. Time to enjoy the win."
    : completedTopics === 0
      ? "Your next adventure is ready."
      : progressPercent >= 70
        ? "Almost there. One more push."
        : "Nice momentum. Keep going.";

  return (
    <motion.section
      className="relative mb-8 overflow-hidden rounded-[28px] border border-primary/15 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.28),_transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,255,255,0.88))] p-5 shadow-[0_18px_40px_rgba(79,70,229,0.12)] dark:bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.35),_transparent_38%),linear-gradient(180deg,rgba(18,20,34,0.96),rgba(18,20,34,0.9))]"
      initial={{ y: 14, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-secondary to-indigo-400" />
      <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-secondary/10 blur-3xl" />

      <div className="relative z-10">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-primary">
              <Target className="h-3.5 w-3.5" />
              Day {dayPlan.dayNumber} Mission
            </div>
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-text-primary">
                {dayPlan.completed ? "Daily Quest Cleared" : "Today's Quest"}
              </h2>
              <p className="mt-1 max-w-[26ch] text-sm leading-relaxed text-text-secondary">
                {heroMessage}
              </p>
            </div>
          </div>

          <BookwormMascot
            size={62}
            mood={dayPlan.completed ? "cheer" : completedTopics > 0 ? "read" : "idle"}
            message={
              dayPlan.completed
                ? "We did it!"
                : remainingXp > 0
                  ? `+${remainingXp} XP waiting`
                  : "All set"
            }
            messageTone={dayPlan.completed ? "success" : "primary"}
            align="center"
            animateFloat
          />
        </div>

        <div className="mb-5 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-bg/70 p-3">
            <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted">
              <Clock3 className="h-3.5 w-3.5" />
              Time
            </div>
            <div className="font-display text-lg font-bold text-text-primary">
              {estimatedMinutes}m
            </div>
          </div>
          <div className="rounded-2xl bg-bg/70 p-3">
            <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted">
              <Zap className="h-3.5 w-3.5 text-primary" />
              Reward
            </div>
            <div className="font-display text-lg font-bold text-text-primary">
              {remainingXp} XP
            </div>
          </div>
          <div className="rounded-2xl bg-bg/70 p-3">
            <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted">
              <Sparkles className="h-3.5 w-3.5 text-secondary" />
              Progress
            </div>
            <div className="font-display text-lg font-bold text-text-primary">
              {progressPercent}%
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold">
            <span className="text-text-secondary">Daily progress</span>
            <span className="text-text-primary">
              {completedTopics}/{totalTopics} topics
            </span>
          </div>
          <div className="relative h-3 overflow-hidden rounded-full bg-border">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-primary via-secondary to-indigo-400"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>

        <div className="space-y-3">
          {dayPlan.topics.map((topic) => (
            <motion.div
              key={topic.id}
              layout
              className={`relative overflow-hidden rounded-2xl border p-3.5 transition-colors ${
                topic.completed
                  ? "border-success/30 bg-success/10"
                  : "border-border bg-surface/70 hover:bg-surface"
              }`}
              whileHover={{ scale: 1.01 }}
            >
              <div className="flex items-start gap-3">
                <motion.button
                  onClick={() => onToggleTopic(topic.id, topic.completed)}
                  whileTap={{ scale: 0.8 }}
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-all ${
                    topic.completed
                      ? "border-success bg-success text-white"
                      : "border-text-muted bg-surface hover:border-primary"
                  }`}
                  aria-label={`Toggle ${topic.title}`}
                >
                  <AnimatePresence>
                    {topic.completed ? (
                      <motion.div
                        initial={{ scale: 0, rotate: -45 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0 }}
                        transition={{ type: "spring", stiffness: 400 }}
                      >
                        <Check className="h-3.5 w-3.5 stroke-[3px]" />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.button>

                <div className="min-w-0 flex-1">
                  <div
                    className={`text-sm font-semibold ${
                      topic.completed
                        ? "text-text-muted line-through"
                        : "text-text-primary"
                    }`}
                  >
                    {topic.title}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {subjects.length > 1 ? (
                      <span className="rounded-full bg-primary/15 px-2 py-1 text-[10px] font-bold uppercase text-primary">
                        {subjects.find((subject) => subject.id === topic.subjectId)?.name ??
                          "Unknown"}
                      </span>
                    ) : null}
                    <span
                      className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${
                        topic.difficulty === "easy"
                          ? "bg-success/15 text-success"
                          : topic.difficulty === "hard"
                            ? "bg-error/15 text-error"
                            : "bg-warning/15 text-warning"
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
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
