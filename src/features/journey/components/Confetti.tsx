import { useMemo } from "react";
import { motion } from "framer-motion";

const CONFETTI_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#fbbf24",
  "#10b981",
  "#f43f5e",
  "#a78bfa",
  "#34d399",
  "#60a5fa",
];

interface ConfettiProps {
  count?: number;
}

export default function Confetti({ count = 32 }: ConfettiProps) {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        index,
        color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
        startX: Math.random() * 100,
        delay: Math.random() * 0.7,
        size: 6 + Math.random() * 9,
        drift: (Math.random() - 0.5) * 180,
        duration: 2.2 + Math.random() * 1.4,
        repeatDelay: Math.random() * 0.8,
        isRect: index % 3 !== 0,
      })),
    [count]
  );

  return (
    <>
      {particles.map((particle) => (
        <motion.div
          key={particle.index}
          className="pointer-events-none absolute top-0"
          style={{
            left: `${particle.startX}%`,
            width: particle.isRect ? particle.size : particle.size * 0.9,
            height: particle.isRect ? particle.size * 0.5 : particle.size * 0.9,
            background: particle.color,
            borderRadius: particle.isRect ? 2 : "50%",
          }}
          initial={{ y: 0, rotate: 0, opacity: 1, x: 0 }}
          animate={{
            y: ["0vh", "110vh"],
            rotate: [0, 360 * (particle.index % 2 === 0 ? 1 : -1)],
            x: [0, particle.drift],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            ease: "easeIn",
            repeat: Infinity,
            repeatDelay: particle.repeatDelay,
          }}
        />
      ))}
    </>
  );
}
