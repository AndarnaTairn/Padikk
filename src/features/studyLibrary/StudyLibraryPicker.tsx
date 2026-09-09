import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { studyLibraryService } from '../../shared/services/studyLibrary';
import { toSubject, smartDuration } from '../../shared/types/studyLibrary';
import type { Semester, Branch, LibrarySubject, ElectiveGroup } from '../../shared/types/studyLibrary';
import { generateMultiSubjectJourneyPlan } from '../../shared/services/planner/journeyPlanner';
import { saveJourney } from '../../shared/storage/journeyStorage';
import type { JourneyState } from '../../shared/types';
import PickerHeader from './components/PickerHeader';
import SemesterGrid from './components/SemesterGrid';
import BranchGrid from './components/BranchGrid';
import ElectivePicker from './components/ElectivePicker';
import SyllabusPreview from './components/SyllabusPreview';

type PickerStep = 'semester' | 'branch' | 'electives' | 'preview';

interface StudyLibraryPickerProps {
  onBack: () => void;
}

const UNIVERSITY_ID = 'ktu';
const SCHEME_ID = 'ktu-2019';

const stepIndex: Record<PickerStep, number> = {
  semester: 0, branch: 1, electives: 2, preview: 3,
};

const slideVariants = {
  hidden: { opacity: 0, x: 40 },
  visible: { opacity: 1, x: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 30 } },
  exit: { opacity: 0, x: -40, transition: { duration: 0.15 } },
};

export default function StudyLibraryPicker({ onBack }: StudyLibraryPickerProps) {
  const navigate = useNavigate();

  const [step, setStep] = useState<PickerStep>('semester');
  const [semesters, setSemesters] = useState<Semester[] | null>(null);
  const [loadingBranch, setLoadingBranch] = useState(false);

  const [selectedSemester, setSelectedSemester] = useState<Semester | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [selectedElectives, setSelectedElectives] = useState<Record<string, LibrarySubject>>({});
  const [isGenerating, setIsGenerating] = useState(false);

  // Load semesters on first render
  useEffect(() => {
    studyLibraryService.getSemesters(UNIVERSITY_ID, SCHEME_ID).then(setSemesters);
  }, []);

  // ── Step handlers ─────────────────────────────────────────────────────────

  const handleSemesterSelect = async (sem: Semester) => {
    setSelectedSemester(sem);
    setSelectedBranch(null);
    setSelectedElectives({});

    // If only one branch, auto-load it and skip branch grid
    if (sem.branches.length === 1) {
      setLoadingBranch(true);
      const branch = await studyLibraryService.getBranch(UNIVERSITY_ID, SCHEME_ID, sem.id, sem.branches[0].id);
      setLoadingBranch(false);
      if (branch) {
        setSelectedBranch(branch);
        setStep(branch.electiveGroups.length > 0 ? 'electives' : 'preview');
      }
    } else {
      setStep('branch');
    }
  };

  const handleBranchSelect = async (branchStub: Branch) => {
    setLoadingBranch(true);
    const branch = await studyLibraryService.getBranch(UNIVERSITY_ID, SCHEME_ID, selectedSemester!.id, branchStub.id);
    setLoadingBranch(false);
    if (branch) {
      setSelectedBranch(branch);
      setSelectedElectives({});
      setStep(branch.electiveGroups.length > 0 ? 'electives' : 'preview');
    }
  };

  const handleElectiveContinue = () => setStep('preview');

  const handleGenerate = async () => {
    if (!selectedBranch) return;
    setIsGenerating(true);
    await new Promise(r => setTimeout(r, 0));

    try {
      // Build final subject list: core + labs + chosen electives
      const chosenElectives: LibrarySubject[] = Object.values(selectedElectives);
      const allLibrarySubjects: LibrarySubject[] = [
        ...selectedBranch.core,
        ...selectedBranch.labs,
        ...chosenElectives,
      ];

      const subjects = allLibrarySubjects.map(toSubject);
      const duration = smartDuration(allLibrarySubjects);
      const dayPlans = generateMultiSubjectJourneyPlan(subjects, duration);

      // Lean storage: strip topics from subjects (they live in dayPlans)
      const subjectsForStorage = subjects.map(s => ({
        ...s,
        modules: s.modules.map(({ id, title }) => ({ id, title, topics: [] })),
      }));

      const newJourney: JourneyState = {
        subjects: subjectsForStorage,
        duration,
        createdAt: new Date().toISOString(),
        streak: 0,
        longestStreak: 0,
        totalXP: 0,
        completedTopics: 0,
        completedModules: 0,
        unlockedBadges: [],
        dayPlans,
        lastActiveDate: null,
      };

      saveJourney(newJourney);
      navigate('/', { replace: true });
    } catch (err) {
      console.error('Journey generation error:', err);
      setIsGenerating(false);
    }
  };

  // ── Back navigation ───────────────────────────────────────────────────────

  const handleBack = () => {
    if (step === 'semester') { onBack(); return; }
    if (step === 'branch') { setStep('semester'); return; }
    if (step === 'electives') {
      setStep(selectedSemester && selectedSemester.branches.length === 1 ? 'semester' : 'branch');
      return;
    }
    if (step === 'preview') {
      setStep(selectedBranch && selectedBranch.electiveGroups.length > 0 ? 'electives' : 'branch');
    }
  };

  // ── Breadcrumb ────────────────────────────────────────────────────────────

  const breadcrumb: string[] = [];
  if (selectedSemester) breadcrumb.push(selectedSemester.label);
  if (selectedBranch && step !== 'semester') breadcrumb.push(selectedBranch.shortName);

  // ── Total steps (electives step is conditional) ───────────────────────────
  const hasElectives = (selectedBranch?.electiveGroups.length ?? 0) > 0;
  const totalSteps = hasElectives ? 4 : 3;
  const currentStepIdx = stepIndex[step] > (hasElectives ? 3 : 2)
    ? (hasElectives ? 3 : 2)
    : stepIndex[step];

  // ── All subjects for preview ──────────────────────────────────────────────
  const previewSubjects: LibrarySubject[] = selectedBranch
    ? [...selectedBranch.core, ...selectedBranch.labs, ...Object.values(selectedElectives)]
    : [];
  const previewDuration = smartDuration(previewSubjects);

  if (!semesters || loadingBranch) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-bg via-bg to-primary/5 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-text-muted">{loadingBranch ? 'Loading syllabus…' : 'Loading library…'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg via-bg to-primary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <PickerHeader
          onBack={handleBack}
          breadcrumb={breadcrumb}
          totalSteps={totalSteps}
          currentStep={currentStepIdx}
        />

        <div className="card-premium">
          <AnimatePresence mode="wait">
            {step === 'semester' && (
              <motion.div key="semester" variants={slideVariants} initial="hidden" animate="visible" exit="exit">
                <SemesterGrid semesters={semesters} onSelect={handleSemesterSelect} />
              </motion.div>
            )}
            {step === 'branch' && selectedSemester && (
              <motion.div key="branch" variants={slideVariants} initial="hidden" animate="visible" exit="exit">
                <BranchGrid branches={selectedSemester.branches} onSelect={handleBranchSelect} />
              </motion.div>
            )}
            {step === 'electives' && selectedBranch && (
              <motion.div key="electives" variants={slideVariants} initial="hidden" animate="visible" exit="exit">
                <ElectivePicker
                  electiveGroups={selectedBranch.electiveGroups as ElectiveGroup[]}
                  selections={selectedElectives}
                  onChange={(groupId, subject) =>
                    setSelectedElectives(prev => ({ ...prev, [groupId]: subject }))
                  }
                  onContinue={handleElectiveContinue}
                />
              </motion.div>
            )}
            {step === 'preview' && selectedBranch && (
              <motion.div key="preview" variants={slideVariants} initial="hidden" animate="visible" exit="exit">
                <SyllabusPreview
                  subjects={previewSubjects}
                  duration={previewDuration}
                  onGenerate={handleGenerate}
                  isGenerating={isGenerating}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
