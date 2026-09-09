import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';
import type { ElectiveGroup, LibrarySubject } from '../../../shared/types/studyLibrary';

interface ElectivePickerProps {
  electiveGroups: ElectiveGroup[];
  selections: Record<string, LibrarySubject>;
  onChange: (groupId: string, subject: LibrarySubject) => void;
  onContinue: () => void;
}

export default function ElectivePicker({ electiveGroups, selections, onChange, onContinue }: ElectivePickerProps) {
  const [expandedGroup, setExpandedGroup] = useState<string | null>(electiveGroups[0]?.id ?? null);
  const allResolved = electiveGroups.every(g => g.id in selections);

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary mb-1">Choose Your Electives</h2>
      <p className="text-sm text-text-muted mb-6">Select one subject for each elective group.</p>
      <div className="space-y-3 mb-6">
        {electiveGroups.map((group, gi) => {
          const selected = selections[group.id];
          const isExpanded = expandedGroup === group.id;
          const headerClass = selected ? 'bg-primary text-white' : 'bg-border text-text-muted';
          return (
            <motion.div key={group.id} className="border border-border rounded-xl overflow-hidden"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: gi * 0.08 }}>
              <button onClick={() => setExpandedGroup(isExpanded ? null : group.id)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-surface/60 transition">
                <div>
                  <div className="text-sm font-semibold text-text-primary">{group.label}</div>
                  {selected
                    ? <div className="text-xs text-primary mt-0.5 flex items-center gap-1"><CheckCircle className="w-3 h-3" />{selected.name}</div>
                    : <div className="text-xs text-text-muted mt-0.5">Pick one of {group.options.length} options</div>
                  }
                </div>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${headerClass}`}>
                  {selected ? <CheckCircle className="w-3.5 h-3.5" /> : <span className="text-xs font-bold">{gi + 1}</span>}
                </div>
              </button>
              {isExpanded && (
                <div className="border-t border-border divide-y divide-border/50">
                  {group.options.map(subject => {
                    const isChosen = selected?.id === subject.id;
                    const topicCount = subject.modules.reduce((s, m) => s + m.topics.length, 0);
                    const rowClass = isChosen
                      ? 'bg-primary/8 border-l-2 border-l-primary'
                      : 'hover:bg-surface/60';
                    const nameClass = isChosen ? 'text-primary' : 'text-text-primary';
                    return (
                      <button key={subject.id}
                        onClick={() => {
                          onChange(group.id, subject);
                          const next = electiveGroups.find(
                            g => g.id !== group.id && !(g.id in { ...selections, [group.id]: subject })
                          );
                          setExpandedGroup(next?.id ?? null);
                        }}
                        className={`w-full flex items-center justify-between p-4 text-left transition ${rowClass}`}>
                        <div>
                          <div className={`text-sm font-medium ${nameClass}`}>{subject.name}</div>
                          <div className="text-xs text-text-muted mt-0.5">{subject.modules.length} modules · {topicCount} topics</div>
                        </div>
                        {isChosen && <CheckCircle className="w-4 h-4 text-primary shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
      <motion.button onClick={onContinue} disabled={!allResolved}
        className="btn btn-primary w-full" animate={{ opacity: allResolved ? 1 : 0.45 }} transition={{ duration: 0.2 }}>
        {allResolved ? 'Preview Syllabus' : `Choose all ${electiveGroups.length} electives to continue`}
      </motion.button>
    </div>
  );
}
