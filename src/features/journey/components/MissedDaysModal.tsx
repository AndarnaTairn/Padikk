import { motion } from "framer-motion";

import BookwormMascot from "./BookwormMascot";

interface MissedDaysModalProps {
  open: boolean;
  missedDaysCount: number;
  onRegenerate: () => void;
  onResume: () => void;
}

export default function MissedDaysModal({
  open,
  missedDaysCount,
  onRegenerate,
  onResume,
}: MissedDaysModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <motion.div
        className="w-full max-w-sm rounded-3xl border border-border bg-surface p-6 text-center shadow-2xl"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        role="alertdialog"
      >
        <div className="mx-auto mb-3 flex justify-center">
          <motion.div animate={{ rotate: [-8, 8, -8] }} transition={{ duration: 0.6, repeat: 3 }}>
            <BookwormMascot
              size={60}
              mood="wow"
              message="Let's recover the streak."
              messageTone="warning"
              animateFloat
            />
          </motion.div>
        </div>
        <h3 className="font-display text-lg font-bold text-text-primary">
          You missed {missedDaysCount} study {missedDaysCount === 1 ? "day" : "days"}.
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-text-secondary">
          Consistency is hard, but you are not starting over. Stick with the
          original plan or redistribute the remaining topics across the time you
          still have.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <button onClick={onRegenerate} className="btn btn-primary py-2.5 text-xs">
            Regenerate Remaining Journey
          </button>
          <button onClick={onResume} className="btn btn-outline py-2.5 text-xs">
            Resume Original Plan
          </button>
        </div>
      </motion.div>
    </div>
  );
}
