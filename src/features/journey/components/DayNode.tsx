import { motion } from "framer-motion";
import { Check, Gift, Star, Trophy } from "lucide-react";

import BookwormMascot from "./BookwormMascot";
import type { JourneyNode } from "../types";

interface DayNodeProps {
  node: JourneyNode;
  index: number;
  onOpen: (dayNumber: number) => void;
}

function NodeBadge({ kind }: { kind: JourneyNode["kind"] }) {
  if (kind === "start") {
    return (
      <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-primary to-secondary px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white shadow">
        Start
      </div>
    );
  }

  if (kind === "standard") {
    return null;
  }

  return (
    <motion.div
      className="absolute -top-8 left-1/2 z-10 -translate-x-1/2"
      animate={{ y: [0, -3, 0] }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
    >
      <div
        className={`flex h-7 w-7 items-center justify-center rounded-full shadow-md ${
          kind === "trophy"
            ? "bg-amber-400 text-amber-950"
            : kind === "chest"
              ? "bg-emerald-400 text-emerald-950"
              : "bg-secondary/85 text-white"
        }`}
      >
        {kind === "trophy" ? (
          <Trophy className="h-3.5 w-3.5" />
        ) : kind === "chest" ? (
          <Gift className="h-3.5 w-3.5" />
        ) : (
          <Star className="h-3.5 w-3.5" />
        )}
      </div>
    </motion.div>
  );
}

export default function DayNode({ node, index, onOpen }: DayNodeProps) {
  const isToday = node.state === "today";
  const isCompleted = node.state === "completed";
  const isMissed = node.state === "missed";
  const mascotSide = index % 2 === 0 ? "right" : "left";

  return (
    <motion.div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: node.x, top: node.y }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 22,
        delay: Math.min(index * 0.04, 1.5),
      }}
    >
      <div className="relative">
        <NodeBadge kind={node.kind} />

        {isToday ? (
          <>
            <div className="pointer-events-none absolute -inset-5 rounded-full bg-primary/20 blur-md" />
            <div className="pointer-events-none absolute -inset-4 animate-ping rounded-full bg-primary/15" />
          </>
        ) : null}

        {isCompleted ? (
          <motion.div
            className="pointer-events-none absolute -inset-2 rounded-full border border-success/50"
            animate={{ scale: [1, 1.24, 1], opacity: [0.7, 0.05, 0.7] }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 0.12,
            }}
          />
        ) : null}

        <motion.button
          onClick={() => onOpen(node.dayNumber)}
          whileHover={{ scale: 1.14 }}
          whileTap={{ scale: 0.86 }}
          animate={isToday ? { y: [0, -5, 0] } : {}}
          transition={isToday ? { duration: 2.2, repeat: Infinity, ease: "easeInOut" } : {}}
          className={`relative flex h-14 w-14 items-center justify-center rounded-full border-2 font-display text-sm font-bold shadow-lg transition-colors ${
            isCompleted
              ? "border-success bg-success text-white shadow-[0_0_24px_rgba(16,185,129,0.35)]"
              : isToday
                ? "border-primary bg-gradient-to-br from-primary via-secondary to-indigo-400 text-white shadow-[0_0_30px_rgba(99,102,241,0.42)]"
                : isMissed
                  ? "border-error/60 bg-surface text-error"
                  : "border-border bg-surface/95 text-text-muted"
          }`}
        >
          {isCompleted ? (
            <Check className="h-5 w-5 stroke-[3.5px]" />
          ) : isMissed ? (
            <span className="text-xs font-black">!</span>
          ) : (
            node.dayNumber
          )}
        </motion.button>

        {node.hasMascot ? (
          <motion.div
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${mascotSide === "right" ? "left-[68px]" : "right-[68px]"}`}
            animate={{ y: [0, -6, 0] }}
            transition={{
              duration: 2.6 + (index % 4) * 0.3,
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 0.2,
            }}
          >
            <BookwormMascot
              size={44}
              mood={node.mascotMood}
              message={node.mascotMessage}
              messageTone={isMissed ? "warning" : isCompleted ? "success" : "primary"}
              align={mascotSide === "right" ? "left" : "right"}
            />
          </motion.div>
        ) : null}
      </div>
    </motion.div>
  );
}
