import { motion } from 'framer-motion';
import type { Branch } from '../../../shared/types/studyLibrary';

interface BranchGridProps {
  branches: Branch[];
  onSelect: (branch: Branch) => void;
}

const branchColors: Record<string, string> = {
  CSE: 'text-primary border-primary/40 hover:bg-primary/8',
  ECE: 'text-secondary border-secondary/40 hover:bg-secondary/8',
  ME:  'text-warning border-warning/40 hover:bg-warning/8',
  CE:  'text-success border-success/40 hover:bg-success/8',
  EEE: 'text-error border-error/40 hover:bg-error/8',
};

export default function BranchGrid({ branches, onSelect }: BranchGridProps) {
  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary mb-1">Select Your Branch</h2>
      <p className="text-sm text-text-muted mb-6">Choose your engineering branch / programme.</p>
      <div className="grid grid-cols-2 gap-3">
        {branches.map((branch, i) => {
          const colorClass = branchColors[branch.shortName] ?? 'text-primary border-primary/40 hover:bg-primary/8';
          return (
            <motion.button
              key={branch.id}
              onClick={() => onSelect(branch)}
              className={`p-5 rounded-xl border-2 bg-surface text-left transition-all ${colorClass}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, type: 'spring', stiffness: 300, damping: 28 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <div className="font-display text-3xl font-bold leading-none mb-1">{branch.shortName}</div>
              <div className="text-xs text-text-muted leading-snug">{branch.name}</div>
              <div className="mt-3 text-xs text-text-secondary">
                {branch.core.length + branch.labs.length} core subjects
                {branch.electiveGroups.length > 0 && ` · ${branch.electiveGroups.length} elective groups`}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
