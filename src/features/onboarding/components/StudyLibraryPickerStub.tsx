import { motion } from "framer-motion";
import { ChevronLeft, BookOpen, GitBranch, ListChecks, Eye, Clock } from "lucide-react";

interface StudyLibraryPickerStubProps {
  onBack: () => void;
}

const flowSteps = [
  { icon: BookOpen, label: "Semester",  desc: "S1 – S8" },
  { icon: GitBranch, label: "Branch",   desc: "CSE, ECE…" },
  { icon: ListChecks, label: "Electives", desc: "Pick yours" },
  { icon: Eye, label: "Preview",    desc: "Review syllabus" },
];

export default function StudyLibraryPickerStub({ onBack }: StudyLibraryPickerStubProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-bg via-bg to-primary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Back button */}
        <motion.button
          onClick={onBack}
          className="btn btn-ghost mb-6 flex items-center gap-2 px-3 py-2 text-sm"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25 }}
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </motion.button>

        {/* Card */}
        <motion.div
          className="card-premium"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 24, delay: 0.1 }}
        >
          {/* Coming soon badge */}
          <div className="mb-6 flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 border border-warning/30 px-3 py-1 text-xs font-semibold text-warning">
              <Clock className="w-3 h-3" />
              Coming Soon
            </span>
          </div>

          <h2 className="font-display text-2xl font-bold text-text-primary leading-tight">
            Select your semester to get started
          </h2>
          <p className="mt-2 text-sm text-text-muted leading-relaxed">
            The Study Library is being built. Soon you'll be able to pick your semester,
            branch and electives — and get a full journey in seconds, no upload needed.
          </p>

          {/* Flow illustration */}
          <div className="mt-8">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-text-muted">
              How it will work
            </p>
            <div className="flex items-start gap-0">
              {flowSteps.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div key={idx} className="flex flex-1 flex-col items-center">
                    <div className="flex w-full items-center">
                      {/* Connector line – left */}
                      <div className={`h-0.5 flex-1 ${idx === 0 ? "opacity-0" : "bg-border"}`} />
                      {/* Circle */}
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 border border-primary/25 text-primary">
                        <Icon className="w-4 h-4" />
                      </div>
                      {/* Connector line – right */}
                      <div className={`h-0.5 flex-1 ${idx === flowSteps.length - 1 ? "opacity-0" : "bg-border"}`} />
                    </div>
                    <div className="mt-2 text-center">
                      <p className="text-xs font-semibold text-text-primary">{step.label}</p>
                      <p className="text-xs text-text-muted">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CTA — disabled */}
          <button
            disabled
            className="btn btn-primary w-full mt-8 opacity-50 cursor-not-allowed"
          >
            Coming Soon
          </button>
        </motion.div>

      </div>
    </div>
  );
}
