import { motion } from "framer-motion";
import { Check, Play, X } from "lucide-react";

import type { DayPlan } from "../../../shared/types";

interface DayDetailsModalProps {
  dayPlan: DayPlan | null;
  isToday: boolean;
  onClose: () => void;
}

export default function DayDetailsModal({
  dayPlan,
  isToday,
  onClose,
}: DayDetailsModalProps) {
  if (!dayPlan) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
      <motion.div
        className="w-full max-w-sm rounded-3xl border border-border bg-surface p-5 text-left shadow-2xl"
        initial={{ scale: 0.85, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-text-primary">
              Day {dayPlan.dayNumber} Assignment
            </h3>
            <p className="mt-1 text-xs text-text-secondary">
              Planned date: <span className="font-semibold">{dayPlan.date}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1 text-text-muted hover:bg-bg hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {dayPlan.topics.map((topic) => (
            <div
              key={topic.id}
              className="flex items-center gap-2 rounded-2xl border border-border bg-bg/30 p-3"
            >
              <div
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                  topic.completed ? "bg-success text-white" : "border border-text-muted"
                }`}
              >
                {topic.completed ? <Check className="h-2.5 w-2.5 stroke-[3px]" /> : null}
              </div>
              <div className="flex flex-col">
                <span
                  className={`text-xs font-medium ${
                    topic.completed
                      ? "text-text-muted line-through"
                      : "text-text-primary"
                  }`}
                >
                  {topic.title}
                </span>
                <span className="mt-0.5 text-[10px] text-text-muted">
                  {topic.difficulty} · {topic.estimatedMinutes}m · +{topic.xp} XP
                </span>
              </div>
            </div>
          ))}
        </div>

        {isToday && !dayPlan.completed ? (
          <button
            onClick={onClose}
            className="btn btn-primary mt-4 flex w-full items-center justify-center gap-2 py-2 text-xs"
          >
            <Play className="h-3 w-3 fill-white" />
            Study Today's Topics
          </button>
        ) : null}
      </motion.div>
    </div>
  );
}
