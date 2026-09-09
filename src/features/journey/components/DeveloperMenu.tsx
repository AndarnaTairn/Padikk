import { motion } from "framer-motion";
import { RotateCcw, Terminal, X } from "lucide-react";

interface DeveloperMenuProps {
  open: boolean;
  todayStr: string;
  activeDayNumber?: number;
  streak: number;
  lastActiveDate: string | null;
  onClose: () => void;
  onNextDay: () => void;
  onNextWeek: () => void;
  onResetDate: () => void;
}

export default function DeveloperMenu({
  open,
  todayStr,
  activeDayNumber,
  streak,
  lastActiveDate,
  onClose,
  onNextDay,
  onNextWeek,
  onResetDate,
}: DeveloperMenuProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
      <motion.div
        className="w-full max-w-md rounded-t-3xl border-t border-border bg-surface p-6 text-left shadow-2xl"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-error/10 p-2 text-error">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-text-primary">
                Developer Panel
              </h3>
              <p className="text-xs text-text-secondary">
                Simulate time without touching real journey logic.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1 text-text-muted hover:bg-bg hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3 rounded-2xl bg-bg p-3 font-mono text-[11px] text-text-secondary">
          <div>
            <div className="mb-1 text-text-muted">Simulated today</div>
            <div className="font-bold text-primary">{todayStr}</div>
          </div>
          <div>
            <div className="mb-1 text-text-muted">Active day</div>
            <div className="font-bold text-text-primary">{activeDayNumber ?? "-"}</div>
          </div>
          <div>
            <div className="mb-1 text-text-muted">Streak</div>
            <div className="font-bold text-amber-600">{streak} days</div>
          </div>
          <div>
            <div className="mb-1 text-text-muted">Last active</div>
            <div className="font-bold text-text-primary">{lastActiveDate ?? "null"}</div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={onNextDay}
            className="btn btn-outline flex items-center justify-between py-2.5 text-xs"
          >
            <span>Skip forward 1 day</span>
            <span className="font-mono text-[10px] text-text-muted">+24 hours</span>
          </button>
          <button
            onClick={onNextWeek}
            className="btn btn-outline flex items-center justify-between py-2.5 text-xs"
          >
            <span>Skip forward 7 days</span>
            <span className="font-mono text-[10px] text-text-muted">+168 hours</span>
          </button>
          <button
            onClick={onResetDate}
            className="btn btn-ghost flex justify-center gap-1 py-2 text-xs font-semibold text-error"
          >
            <RotateCcw className="h-3 w-3" />
            Reset simulated date
          </button>
        </div>
      </motion.div>
    </div>
  );
}
