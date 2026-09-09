import { motion } from "framer-motion";

interface XpBurstProps {
  xp: number;
  onDone: () => void;
}

export default function XpBurst({ xp, onDone }: XpBurstProps) {
  return (
    <motion.div
      className="pointer-events-none fixed left-1/2 bottom-[36%] z-[60] -translate-x-1/2"
      initial={{ opacity: 1, y: 0, scale: 1.2 }}
      animate={{ opacity: 0, y: -90, scale: 0.92 }}
      transition={{ duration: 1.15, ease: "easeOut" }}
      onAnimationComplete={onDone}
    >
      <motion.div
        className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border border-yellow-300/60"
        initial={{ scale: 0.4, opacity: 0.6 }}
        animate={{ scale: 1.8, opacity: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
      <div className="font-display text-base font-extrabold text-yellow-400 drop-shadow-md">
        +{xp} XP
      </div>
    </motion.div>
  );
}
