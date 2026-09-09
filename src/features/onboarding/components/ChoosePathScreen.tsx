import { motion } from "framer-motion";
import { BookOpen, Upload, ChevronRight, Star } from "lucide-react";
import logo from "../../../assets/logo.png";

interface ChoosePathScreenProps {
  onSelectLibrary: () => void;
  onSelectUpload: () => void;
}

export default function ChoosePathScreen({
  onSelectLibrary,
  onSelectUpload,
}: ChoosePathScreenProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-bg via-bg to-primary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Header */}
        <motion.div
          className="mb-10 flex flex-col items-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <img
            src={logo}
            alt="Padikk Logo"
            className="mb-4 h-28 w-28 object-contain drop-shadow-xl"
          />
          <h1 className="text-5xl font-display font-bold tracking-tight text-white">
            Padikk
          </h1>
          <p className="mt-2 text-center text-lg text-text-muted">
            How would you like to begin?
          </p>
        </motion.div>

        {/* Cards */}
        <div className="space-y-4">

          {/* Study Library Card */}
          <motion.button
            onClick={onSelectLibrary}
            className="w-full text-left card-premium border-primary/40 hover:border-primary hover:bg-primary/5 group relative overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 24 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {/* Recommended badge */}
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary border border-primary/30">
              <Star className="w-3 h-3 fill-primary" />
              Recommended
            </span>

            <div className="flex items-start gap-4 pr-24">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display text-lg font-semibold text-text-primary group-hover:text-primary transition-colors">
                  Study Library
                </h3>
                <p className="mt-0.5 text-sm text-text-muted leading-snug">
                  Pick your semester, branch and electives � we'll build your journey instantly.
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end text-primary text-sm font-medium gap-1">
              Get started
              <ChevronRight className="w-4 h-4" />
            </div>
          </motion.button>

          {/* Upload Syllabus Card */}
          <motion.button
            onClick={onSelectUpload}
            className="w-full text-left card-premium hover:border-secondary/60 hover:bg-secondary/5 group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, type: "spring", stiffness: 260, damping: 24 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
                <Upload className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display text-lg font-semibold text-text-primary group-hover:text-secondary transition-colors">
                  Upload My Own Syllabus
                </h3>
                <p className="mt-0.5 text-sm text-text-muted leading-snug">
                  Upload or paste your own syllabus PDF � we'll parse it and create a custom journey.
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end text-secondary text-sm font-medium gap-1">
              Upload syllabus
              <ChevronRight className="w-4 h-4" />
            </div>
          </motion.button>

        </div>
      </div>
    </div>
  );
}
