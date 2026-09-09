import { motion } from "framer-motion";
import { Award, Flame, Zap } from "lucide-react";

import BookwormMascot from "./BookwormMascot";
import Confetti from "./Confetti";

interface CelebrationModalProps {
  open: boolean;
  dayNumber: number | null;
  xpEarned: number;
  streak: number;
  onClose: () => void;
}

export default function CelebrationModal({
  open,
  dayNumber,
  xpEarned,
  streak,
  onClose,
}: CelebrationModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <Confetti />
      <div className="flex h-full flex-col items-center justify-center bg-gradient-to-b from-primary to-secondary px-6 text-center text-white">
        <motion.div
          className="mb-3"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 12 }}
        >
          <BookwormMascot size={96} mood="cheer" animateFloat message="Quest cleared!" />
        </motion.div>

        <motion.div
          className="relative mb-5"
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
        >
          <div className="absolute -inset-4 animate-ping rounded-full bg-white/20" />
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-primary shadow-xl">
            <Award className="h-8 w-8" />
          </div>
        </motion.div>

        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="font-display text-3xl font-extrabold tracking-tight"
        >
          Quest Complete!
        </motion.h2>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-2 text-sm text-white/80"
        >
          You nailed Day {dayNumber}. Keep the streak alive.
        </motion.p>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="mt-5 flex items-center gap-1.5 rounded-full bg-white/20 px-4 py-2 font-display text-sm font-bold backdrop-blur-md"
        >
          <Zap className="h-4 w-4 fill-white" />
          <span>+{xpEarned} XP earned</span>
        </motion.div>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="mt-3 flex items-center gap-1.5 rounded-full bg-amber-500/30 px-4 py-2 font-display text-sm font-bold text-amber-200 backdrop-blur-md"
        >
          <Flame className="h-4 w-4 fill-amber-300" />
          <span>Streak: {streak} days</span>
        </motion.div>
        <motion.button
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.65 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          onClick={onClose}
          className="btn mt-10 w-full max-w-xs bg-black text-sm font-bold text-primary shadow-lg hover:bg-white/90"
        >
          Continue Journey
        </motion.button>
      </div>
    </div>
  );
}
