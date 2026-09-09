import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';

interface PickerHeaderProps {
  onBack: () => void;
  breadcrumb: string[];
  totalSteps: number;
  currentStep: number;
}

export default function PickerHeader({ onBack, breadcrumb, totalSteps, currentStep }: PickerHeaderProps) {
  return (
    <div className="mb-6">
      <motion.button
        onClick={onBack}
        className="btn btn-ghost flex items-center gap-2 px-3 py-2 text-sm mb-4"
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
      >
        <ChevronLeft className="w-4 h-4" />
        Back
      </motion.button>
      {breadcrumb.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap mb-3">
          {breadcrumb.map((crumb, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-text-muted text-xs">/</span>}
              <span className="text-xs font-semibold text-primary">{crumb}</span>
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        {Array.from({ length: totalSteps }).map((_, i) => {
          const widthClass = i < currentStep ? 'w-6' : 'w-4';
          const colorClass = i <= currentStep ? 'bg-primary' : 'bg-border';
          return (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${widthClass} ${colorClass}`}
            />
          );
        })}
      </div>
    </div>
  );
}
