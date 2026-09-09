import { motion } from 'framer-motion';
import type { Semester } from '../../../shared/types/studyLibrary';

interface SemesterGridProps {
  semesters: Semester[];
  onSelect: (semester: Semester) => void;
}

export default function SemesterGrid({ semesters, onSelect }: SemesterGridProps) {
  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary mb-1">Select Your Semester</h2>
      <p className="text-sm text-text-muted mb-6">Choose the semester you are currently studying.</p>
      <div className="grid grid-cols-4 gap-3">
        {semesters.map((sem, i) => {
          const hasData = sem.branches.length > 0;
          const baseClass = hasData
            ? 'border-border bg-surface hover:border-primary hover:bg-primary/8 cursor-pointer'
            : 'border-border/50 bg-surface/50 opacity-50 cursor-not-allowed';
          return (
            <motion.button
              key={sem.id}
              onClick={() => hasData && onSelect(sem)}
              disabled={!hasData}
              className={`relative p-4 rounded-xl border-2 text-center transition-all ${baseClass}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, type: 'spring', stiffness: 300, damping: 28 }}
              whileHover={hasData ? { scale: 1.04 } : {}}
              whileTap={hasData ? { scale: 0.97 } : {}}
            >
              <div className="font-display text-2xl font-bold text-primary leading-none mb-1">S{sem.number}</div>
              <div className="text-xs text-text-muted">Semester {sem.number}</div>
              {!hasData && (
                <span className="absolute -top-1.5 -right-1.5 text-[9px] font-semibold bg-surface border border-border text-text-muted px-1.5 py-0.5 rounded-full">Soon</span>
              )}
              {hasData && (
                <span className="absolute -top-1.5 -right-1.5 text-[9px] font-semibold bg-primary/15 border border-primary/30 text-primary px-1.5 py-0.5 rounded-full">Ready</span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
