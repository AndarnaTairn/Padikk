import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, BookOpen, Clock, Zap } from 'lucide-react';
import type { LibrarySubject } from '../../../shared/types/studyLibrary';

function SubjectRow({ subject, index }: { subject: LibrarySubject; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const topicCount = subject.modules.reduce((s, m) => s + m.topics.length, 0);
  const totalMins = subject.modules.flatMap(m => m.topics).reduce((s, t) => s + t.estimatedMinutes, 0);
  const hrs = Math.round(totalMins / 60);
  const typeColor: Record<string, string> = {
    core: 'bg-primary/10 text-primary border-primary/20',
    elective: 'bg-secondary/10 text-secondary border-secondary/20',
    lab: 'bg-success/10 text-success border-success/20',
  };
  return (
    <motion.div className="border border-border rounded-xl overflow-hidden"
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, type: 'spring', stiffness: 300, damping: 28 }}>
      <button onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-surface/60 transition">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <BookOpen className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-text-primary truncate">{subject.name}</div>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="text-xs text-text-muted">{subject.modules.length} modules · {topicCount} topics</span>
            <span className="flex items-center gap-1 text-xs text-text-muted"><Clock className="w-3 h-3" />~{hrs}h</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={"text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize " + (typeColor[subject.type] ?? typeColor.core)}>
            {subject.type}
          </span>
          <ChevronDown className={"w-4 h-4 text-text-muted transition-transform duration-200 " + (expanded ? 'rotate-180' : '')} />
        </div>
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="overflow-hidden">
            <div className="border-t border-border divide-y divide-border/40">
              {subject.modules.map(mod => (
                <div key={mod.id} className="px-4 py-3">
                  <div className="text-xs font-semibold text-text-secondary mb-1.5">{mod.title}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {mod.topics.slice(0, 6).map(t => (
                      <span key={t.id} className="text-[11px] bg-surface border border-border rounded px-2 py-0.5 text-text-muted">{t.title}</span>
                    ))}
                    {mod.topics.length > 6 && <span className="text-[11px] text-text-muted px-1">+{mod.topics.length - 6} more</span>}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

interface SyllabusPreviewProps {
  subjects: LibrarySubject[];
  duration: number;
  onGenerate: () => void;
  isGenerating: boolean;
}

export default function SyllabusPreview({ subjects, duration, onGenerate, isGenerating }: SyllabusPreviewProps) {
  const totalTopics = subjects.reduce((s, sub) => s + sub.modules.reduce((ms, m) => ms + m.topics.length, 0), 0);
  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary mb-1">Your Syllabus</h2>
      <p className="text-sm text-text-muted mb-4">Review your subjects, then generate the journey.</p>
      <div className="flex items-center gap-4 p-3 mb-5 rounded-xl bg-primary/8 border border-primary/20">
        {[
          { val: subjects.length, label: 'Subjects' },
          { val: totalTopics, label: 'Topics' },
          { val: duration, label: 'Days' },
          { val: totalTopics * 30 + ' XP', label: 'Reward' },
        ].map((stat, i) => (
          <div key={i} className="flex items-center gap-4">
            {i > 0 && <div className="w-px h-8 bg-primary/20" />}
            <div className="text-center">
              <div className="text-lg font-display font-bold text-primary flex items-center gap-1">
                {i === 3 && <Zap className="w-3.5 h-3.5" />}{stat.val}
              </div>
              <div className="text-[10px] text-text-muted uppercase tracking-wide">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-2 mb-6 max-h-[320px] overflow-y-auto pr-1">
        {subjects.map((sub, i) => <SubjectRow key={sub.id} subject={sub} index={i} />)}
      </div>
      <motion.button onClick={onGenerate} disabled={isGenerating}
        className="btn btn-primary w-full flex items-center justify-center gap-2"
        whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
        {isGenerating
          ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Building your journey…</>
          : <><Zap className="w-4 h-4" />Generate Journey</>
        }
      </motion.button>
    </div>
  );
}
