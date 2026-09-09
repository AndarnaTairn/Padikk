import { motion } from "framer-motion";

import type { WormMood } from "../types";

interface BookwormMascotProps {
  size?: number;
  mood?: WormMood;
  message?: string;
  messageTone?: "primary" | "success" | "warning";
  align?: "left" | "right" | "center";
  animateFloat?: boolean;
}

function BookwormSvg({
  size = 44,
  mood = "idle",
}: {
  size?: number;
  mood?: WormMood;
}) {
  const isCheer = mood === "cheer";
  const isSleep = mood === "sleep";
  const isWow = mood === "wow";
  const isRead = mood === "read" || mood === "idle";
  const mouthPath = isCheer
    ? "M 17 23 Q 20 27 23 23"
    : isSleep
      ? "M 18 23 Q 20 24 22 23"
      : isWow
        ? "M 17 24 Q 20 29 23 24"
        : "M 18 22 Q 20 25 22 22";

  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 44 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="22" cy="49" rx="7" ry="4" fill="#7c3aed" />
      <ellipse cx="22" cy="43" rx="8.5" ry="5" fill="#8b5cf6" />
      <ellipse cx="22" cy="36" rx="9.5" ry="5.5" fill="#7c3aed" />
      <circle cx="22" cy="22" r="13" fill="#8b5cf6" />
      <line
        x1="17"
        y1="10"
        x2="13"
        y2="4"
        stroke="#6d28d9"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="27"
        y1="10"
        x2="31"
        y2="4"
        stroke="#6d28d9"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12.5" cy="3" r="2.2" fill="#a78bfa" />
      <circle cx="31.5" cy="3" r="2.2" fill="#a78bfa" />
      <ellipse cx="12" cy="25" rx="3" ry="2" fill="#c4b5fd" opacity="0.45" />
      <ellipse cx="32" cy="25" rx="3" ry="2" fill="#c4b5fd" opacity="0.45" />
      <circle
        cx="17"
        cy="21"
        r="5.5"
        stroke="#1e1b4b"
        strokeWidth="1.5"
        fill="white"
        fillOpacity="0.12"
      />
      <circle
        cx="27"
        cy="21"
        r="5.5"
        stroke="#1e1b4b"
        strokeWidth="1.5"
        fill="white"
        fillOpacity="0.12"
      />
      <line
        x1="22.5"
        y1="21"
        x2="21.5"
        y2="21"
        stroke="#1e1b4b"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="11.5"
        y1="20"
        x2="9"
        y2="19"
        stroke="#1e1b4b"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <line
        x1="32.5"
        y1="20"
        x2="35"
        y2="19"
        stroke="#1e1b4b"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {isSleep ? (
        <>
          <path
            d="M 13.5 21 Q 17 18.5 20.5 21"
            stroke="#1e1b4b"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 23.5 21 Q 27 18.5 30.5 21"
            stroke="#1e1b4b"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
          />
          <text x="34" y="15" fontSize="6" fill="#a78bfa" fontWeight="bold">
            z
          </text>
          <text x="37" y="10" fontSize="5" fill="#a78bfa" fontWeight="bold">
            z
          </text>
        </>
      ) : (
        <>
          <circle cx="17" cy="21" r={isWow ? 4 : 3} fill="#1e1b4b" />
          <circle cx="27" cy="21" r={isWow ? 4 : 3} fill="#1e1b4b" />
          <circle cx="18.5" cy="19.5" r="1" fill="white" />
          <circle cx="28.5" cy="19.5" r="1" fill="white" />
        </>
      )}
      <path
        d={mouthPath}
        stroke="#1e1b4b"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      {isRead && (
        <g>
          <rect x="12" y="29" width="20" height="13" rx="2" fill="#1e1b4b" />
          <rect x="13" y="30" width="9" height="11" fill="#f1f5f9" />
          <rect x="22" y="30" width="9" height="11" fill="#e2e8f0" />
          <line
            x1="22"
            y1="30"
            x2="22"
            y2="41"
            stroke="#1e1b4b"
            strokeWidth="1"
          />
          <rect x="27" y="28" width="2" height="5" rx="0.5" fill="#6366f1" />
          <line x1="15" y1="33" x2="20" y2="33" stroke="#94a3b8" strokeWidth="0.8" />
          <line x1="15" y1="35" x2="20" y2="35" stroke="#94a3b8" strokeWidth="0.8" />
          <line x1="15" y1="37" x2="19" y2="37" stroke="#94a3b8" strokeWidth="0.8" />
        </g>
      )}
      {isCheer && (
        <>
          <text x="2" y="13" fontSize="8" fill="#fbbf24">
            ★
          </text>
          <text x="34" y="13" fontSize="8" fill="#fbbf24">
            ★
          </text>
          <text x="6" y="6" fontSize="5" fill="#f59e0b">
            ✦
          </text>
          <text x="32" y="7" fontSize="5" fill="#f59e0b">
            ✦
          </text>
        </>
      )}
      {isWow && (
        <>
          <text x="1" y="16" fontSize="10" fill="#fbbf24">
            !
          </text>
          <text x="36" y="16" fontSize="10" fill="#fbbf24">
            !
          </text>
        </>
      )}
    </svg>
  );
}

const toneClasses = {
  primary: "bg-primary text-white",
  success: "bg-success text-white",
  warning: "bg-warning text-white",
} as const;

const alignClasses = {
  left: "left-0",
  right: "right-0",
  center: "left-1/2 -translate-x-1/2",
} as const;

export default function BookwormMascot({
  size = 44,
  mood = "idle",
  message,
  messageTone = "primary",
  align = "center",
  animateFloat = false,
}: BookwormMascotProps) {
  const mascot = <BookwormSvg size={size} mood={mood} />;

  return (
    <div className="relative inline-flex flex-col items-center">
      {message ? (
        <motion.div
          className={`absolute bottom-[calc(100%+8px)] z-10 whitespace-nowrap rounded-2xl px-3 py-1.5 text-[10px] font-bold shadow-lg ${toneClasses[messageTone]} ${alignClasses[align]}`}
          initial={{ opacity: 0, scale: 0.92, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 20 }}
        >
          {message}
          <div className={`absolute -bottom-1.5 h-3 w-3 rotate-45 ${toneClasses[messageTone].split(" ")[0]} ${align === "right" ? "right-4" : align === "left" ? "left-4" : "left-1/2 -translate-x-1/2"}`} />
        </motion.div>
      ) : null}
      {animateFloat ? (
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        >
          {mascot}
        </motion.div>
      ) : (
        mascot
      )}
    </div>
  );
}
