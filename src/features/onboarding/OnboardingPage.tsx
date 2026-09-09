import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../../assets/logo.png";
import {
  Calendar,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Upload,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
} from "lucide-react";

import ChoosePathScreen from "./components/ChoosePathScreen";
import StudyLibraryPicker from "../../features/studyLibrary/StudyLibraryPicker";

import { loadJourney, saveJourney } from "../../shared/storage/journeyStorage";
import {
  parseSyllabusFromText,
  createSubjectFromModules,
} from "../../shared/services/parser";
import type { ParsedModule, ValidationResult } from "../../shared/services/parser";
import { generateMultiSubjectJourneyPlan } from "../../shared/services/planner/journeyPlanner";

import type { JourneyState, Subject } from "../../shared/types";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type OnboardingStep = 1 | 2 | 3 | 4;
type OnboardingMode = "choose" | "library" | "upload";

interface SubjectInput {
  name: string;
  /** Raw file or pasted text — stored as text after extraction */
  syllabusText: string;
}

interface ParsedSubjectData {
  modules: ParsedModule[];
  validation: ValidationResult;
}

// ---------------------------------------------------------------------------
// Small sub-components
// ---------------------------------------------------------------------------

/** Expandable module node used in the review step */
function ReviewModuleNode({ mod }: { mod: ParsedModule }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mb-2">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 w-full text-left group"
      >
        <ChevronDown
          className={`w-3.5 h-3.5 text-primary transition-transform duration-150 ${open ? "" : "-rotate-90"}`}
        />
        <span className="text-sm font-semibold text-text-primary group-hover:text-primary transition-colors">
          {mod.title}
        </span>
        <span className="ml-auto text-xs text-text-muted">
          {mod.topics.length} topics
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="ml-5 mt-1 space-y-0.5 overflow-hidden"
          >
            {mod.topics.length === 0 ? (
              <li className="text-text-muted italic text-xs">No topics detected</li>
            ) : (
              mod.topics.map((topic, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-text-secondary">
                  <span className="text-primary mt-0.5 shrink-0">•</span>
                  <span>{topic}</span>
                </li>
              ))
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

function OnboardingPage() {
  const navigate = useNavigate();
  const [existingJourney] = useState(() => loadJourney());

  // Mode state � determines which screen is shown
  const [mode, setMode] = useState<OnboardingMode>("choose");

  // Form States
  const [step, setStep] = useState<OnboardingStep>(1);
  const [direction, setDirection] = useState<"next" | "back">("next");

  // Multi-subject management
  const [subjects, setSubjects] = useState<SubjectInput[]>([
    { name: "", syllabusText: "" },
  ]);
  const [activeSubjectIdx, setActiveSubjectIdx] = useState(0);

  // Parsed data from Step 2→3 transition (cached, no re-parsing in step 4)
  const [parsedData, setParsedData] = useState<ParsedSubjectData[]>([]);
  const [isParsing, setIsParsing] = useState(false);

  // Duration choices in days
  const [selectedDuration, setSelectedDuration] = useState<number>(30);
  const [customDays, setCustomDays] = useState<string>("");
  const [isCustomMode, setIsCustomMode] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Redirect if journey already exists
  if (existingJourney) {
    return <Navigate to="/" replace />;
  }

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------

  const goToStep = (nextStep: OnboardingStep) => {
    setDirection(nextStep > step ? "next" : "back");
    setStep(nextStep);
    setErrorMsg(null);
  };

  // ---------------------------------------------------------------------------
  // Step 1: Subject names
  // ---------------------------------------------------------------------------

  const handleStep1Next = () => {
    const validSubjects = subjects.filter((s) => s.name.trim());
    if (validSubjects.length === 0) {
      setErrorMsg("Add at least one subject to begin your semester journey.");
      return;
    }
    goToStep(2);
  };

  const addSubject = () =>
    setSubjects([...subjects, { name: "", syllabusText: "" }]);

  const removeSubject = (idx: number) => {
    if (subjects.length === 1) {
      setErrorMsg("You need at least one subject.");
      return;
    }
    const updated = subjects.filter((_, i) => i !== idx);
    setSubjects(updated);
    if (activeSubjectIdx >= updated.length) {
      setActiveSubjectIdx(updated.length - 1);
    }
  };

  const updateSubjectName = (idx: number, name: string) => {
    const updated = [...subjects];
    updated[idx].name = name;
    setSubjects(updated);
  };

  const updateSyllabusText = (idx: number, text: string) => {
    const updated = [...subjects];
    updated[idx].syllabusText = text;
    setSubjects(updated);
  };

  // ---------------------------------------------------------------------------
  // Step 2: Syllabus upload
  // ---------------------------------------------------------------------------

  const handleFileUpload = async (file: File, idx: number) => {
    try {
      // For the raw text store we only extract text here.
      // Full pipeline runs at step 2→3 transition.
      let text: string;
      if (file.name.toLowerCase().endsWith(".pdf")) {
        // Lightweight extraction for the textarea preview
        const { extractTextFromFile } = await import(
          "../../shared/services/parser"
        );
        const result = await extractTextFromFile(file);
        text = result.text;
      } else {
        text = await file.text();
      }

      const updated = [...subjects];
      updated[idx].syllabusText = text;
      setSubjects(updated);
      setErrorMsg(null);
    } catch {
      setErrorMsg(
        "Failed to read file. Try again with a text file (.txt) or PDF."
      );
    }
  };

  /**
   * Step 2 → 3: Parse all syllabi before showing the review screen.
   * Parsing happens exactly once here; the result is cached in parsedData.
   */
  const handleStep2Next = async () => {
    const validSubjects = subjects.filter(
      (s) => s.name.trim() && s.syllabusText.trim()
    );
    if (validSubjects.length === 0) {
      setErrorMsg("Add syllabus content for at least one subject.");
      return;
    }

    setIsParsing(true);
    setErrorMsg(null);

    try {
      // Text is already extracted — run stages 2–5 synchronously, in parallel,
      // without re-wrapping as a File and re-running PDF.js extraction.
      const results = await Promise.all(
        validSubjects.map(async (subj) => {
          const { pipeline } = parseSyllabusFromText(subj.syllabusText);
          return {
            modules: pipeline.validation.modules,
            validation: pipeline.validation,
          } satisfies ParsedSubjectData;
        })
      );

      // Sync subjects to only the valid ones for the rest of the flow
      const validOnly = subjects.filter(
        (s) => s.name.trim() && s.syllabusText.trim()
      );
      setSubjects(validOnly);
      setParsedData(results);
      goToStep(3);
    } catch (err) {
      console.error("Parsing error:", err);
      setErrorMsg("Failed to parse syllabus. Try a different file format.");
    } finally {
      setIsParsing(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Step 4: Generate journey
  // ---------------------------------------------------------------------------

  const handleGenerateJourney = async () => {
    const duration = isCustomMode
      ? parseInt(customDays, 10) || 30
      : selectedDuration;

    if (duration < 7) {
      setErrorMsg("Journey duration must be at least 7 days.");
      return;
    }

    setIsGenerating(true);
    // Yield to the browser so React can paint the loading state before the
    // synchronous CPU-heavy work (createSubjectFromModules + generateMultiSubjectJourneyPlan
    // + JSON.stringify) blocks the main thread.
    await new Promise((r) => setTimeout(r, 0));

    try {
      // Use cached parsedData — no re-parsing.
      // Build full subject objects (with topics) for day-plan generation,
      // then strip topics from the stored subjects to avoid duplicating every
      // topic object twice in localStorage (once in subjects, once in dayPlans).
      const subjectObjects: Subject[] = subjects
        .filter((s) => s.name.trim())
        .map((subj, idx) => {
          const data = parsedData[idx];
          if (!data) return null;
          return createSubjectFromModules(subj.name, data.modules);
        })
        .filter(Boolean) as Subject[];

      // Lean copy: keep id/name/modules(id+title only) — topics live in dayPlans
      const subjectsForStorage: Subject[] = subjectObjects.map((s) => ({
        ...s,
        modules: s.modules.map(({ id, title }) => ({ id, title, topics: [] })),
      }));

      if (subjectObjects.length === 0) {
        setErrorMsg("No valid subjects to generate a journey from.");
        setIsGenerating(false);
        return;
      }

      const dayPlans = generateMultiSubjectJourneyPlan(
        subjectObjects,
        duration
      );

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
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Journey generation error:", error);
      setErrorMsg("Failed to generate your journey. Try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Animation variants
  // ---------------------------------------------------------------------------

  const slideVariants = {
    hidden: (dir: string) => ({
      opacity: 0,
      x: dir === "next" ? 100 : -100,
    }),
    visible: {
      opacity: 1,
      x: 0,
      transition: { type: "spring" as const, stiffness: 300, damping: 30 },
    },
    exit: (dir: string) => ({
      opacity: 0,
      x: dir === "next" ? -100 : 100,
      transition: { type: "spring" as const, stiffness: 300, damping: 30 },
    }),
  };

  // Step progress indicator
  const stepLabels = ["Subjects", "Syllabi", "Review", "Duration"];

  // Render mode-specific screens before the main upload flow
  if (mode === "choose") {
    return (
      <ChoosePathScreen
        onSelectLibrary={() => setMode("library")}
        onSelectUpload={() => setMode("upload")}
      />
    );
  }

  if (mode === "library") {
    return <StudyLibraryPicker onBack={() => setMode("choose")} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg via-bg to-primary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="mb-10 flex flex-col items-center">
          <img
            src={logo}
            alt="Padikk Logo"
            className="mb-4 h-28 w-28 object-contain drop-shadow-xl"
          />
          <h1 className="text-5xl font-display font-bold tracking-tight text-white">
            Padikk
          </h1>
          <p className="mt-2 text-center text-lg text-text-muted">
            Your syllabus. Your journey.
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {stepLabels.map((label, idx) => {
            const stepNum = (idx + 1) as OnboardingStep;
            const isActive = step === stepNum;
            const isDone = step > stepNum;
            return (
              <div key={idx} className="flex items-center gap-2">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                      isDone
                        ? "bg-primary text-white"
                        : isActive
                        ? "bg-primary text-white ring-4 ring-primary/30"
                        : "bg-surface border border-border text-text-muted"
                    }`}
                  >
                    {isDone ? <CheckCircle className="w-4 h-4" /> : stepNum}
                  </div>
                  <span
                    className={`text-xs hidden sm:block ${
                      isActive ? "text-primary font-medium" : "text-text-muted"
                    }`}
                  >
                    {label}
                  </span>
                </div>
                {idx < stepLabels.length - 1 && (
                  <div
                    className={`w-8 h-0.5 mb-4 transition-all ${
                      isDone ? "bg-primary" : "bg-border"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Card */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur rounded-2xl shadow-lg p-8 border border-primary/20">
          <AnimatePresence mode="wait" custom={direction}>

            {/* ============================================================
                STEP 1: Add Subjects
            ============================================================ */}
            {step === 1 && (
              <motion.div
                key="step-1"
                custom={direction}
                variants={slideVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <h2 className="text-2xl font-bold text-text-primary mb-2">
                  Add Your Subjects
                </h2>
                <p className="text-text-muted mb-6">
                  Create a semester plan by adding all your subjects. You'll
                  study one topic from each every day.
                </p>

                <div className="space-y-4 mb-6">
                  {subjects.map((subject, idx) => (
                    <div key={idx} className="flex gap-3">
                      <input
                        type="text"
                        placeholder={
                          idx === 0 ? "e.g., Mathematics" : "Subject name"
                        }
                        value={subject.name}
                        onChange={(e) => updateSubjectName(idx, e.target.value)}
                        className="input-premium flex-1"
                      />
                      {subjects.length > 1 && (
                        <button
                          onClick={() => removeSubject(idx)}
                          className="btn btn-outline px-3"
                          title="Remove subject"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={addSubject}
                  className="btn btn-secondary w-full mb-6 flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Another Subject
                </button>

                {errorMsg && (
                  <div className="bg-error/10 border border-error/30 rounded-lg p-3 text-error text-sm mb-6">
                    {errorMsg}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => navigate("/")}
                    className="btn btn-ghost flex-1 flex items-center justify-center gap-2"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Cancel
                  </button>
                  <button
                    onClick={handleStep1Next}
                    className="btn btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    Continue
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* ============================================================
                STEP 2: Load Syllabi
            ============================================================ */}
            {step === 2 && (
              <motion.div
                key="step-2"
                custom={direction}
                variants={slideVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <h2 className="text-2xl font-bold text-text-primary mb-2">
                  Load Your Syllabi
                </h2>
                <p className="text-text-muted mb-6">
                  Upload or paste the syllabus for each subject. We'll parse it
                  on the next screen so you can review.
                </p>

                {/* Subject Tabs */}
                <div className="flex gap-2 mb-6 overflow-x-auto">
                  {subjects.map((subject, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSubjectIdx(idx)}
                      className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition ${
                        activeSubjectIdx === idx
                          ? "bg-primary text-white"
                          : "bg-secondary/20 text-text-secondary hover:bg-secondary/30"
                      }`}
                    >
                      {subject.name || `Subject ${idx + 1}`}
                    </button>
                  ))}
                </div>

                {/* Active Subject Editor */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    {subjects[activeSubjectIdx]?.name || "Subject"} Syllabus
                  </label>

                  {/* Upload Zone */}
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files[0];
                      if (file) handleFileUpload(file, activeSubjectIdx);
                    }}
                    className="border-2 border-dashed border-primary/30 rounded-lg p-6 text-center mb-4 hover:border-primary/60 transition"
                  >
                    <Upload className="w-8 h-8 text-primary mx-auto mb-2" />
                    <p className="text-text-primary font-medium">
                      Drag and drop your file
                    </p>
                    <p className="text-text-muted text-sm">(PDF or TXT)</p>
                    <input
                      type="file"
                      accept=".txt,.pdf,application/pdf,text/plain"
                      onChange={(e) => {
                        const file = e.currentTarget.files?.[0];
                        if (file) handleFileUpload(file, activeSubjectIdx);
                        e.currentTarget.value = "";
                      }}
                      className="hidden"
                      id={`file-upload-${activeSubjectIdx}`}
                    />
                    <label
                      htmlFor={`file-upload-${activeSubjectIdx}`}
                      className="inline-block mt-3"
                    >
                      <span className="text-primary font-medium cursor-pointer hover:underline">
                        Or click to browse
                      </span>
                    </label>
                  </div>

                  {/* Textarea */}
                  <textarea
                    placeholder={`Paste ${subjects[activeSubjectIdx]?.name || "subject"} syllabus here\n\nExample:\nModule 1: Topic A\n- Subtopic 1\n- Subtopic 2\n\nModule 2: Topic B\n- Subtopic 3`}
                    value={subjects[activeSubjectIdx]?.syllabusText || ""}
                    onChange={(e) =>
                      updateSyllabusText(activeSubjectIdx, e.target.value)
                    }
                    className="input-premium w-full h-40 resize-none"
                  />

                  {subjects[activeSubjectIdx]?.syllabusText && (
                    <p className="text-xs text-success mt-1.5 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      {subjects[activeSubjectIdx].syllabusText.length.toLocaleString()}{" "}
                      characters ready for parsing
                    </p>
                  )}
                </div>

                {errorMsg && (
                  <div className="bg-error/10 border border-error/30 rounded-lg p-3 text-error text-sm mb-6">
                    {errorMsg}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => goToStep(1)}
                    className="btn btn-ghost flex-1 flex items-center justify-center gap-2"
                    disabled={isParsing}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    onClick={handleStep2Next}
                    disabled={isParsing}
                    className="btn btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    {isParsing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Parsing…
                      </>
                    ) : (
                      <>
                        Parse & Review
                        <ChevronRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {/* ============================================================
                STEP 3: Review Parsed Results
            ============================================================ */}
            {step === 3 && (
              <motion.div
                key="step-3"
                custom={direction}
                variants={slideVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <h2 className="text-2xl font-bold text-text-primary mb-1">
                  Review Parsed Syllabus
                </h2>
                <p className="text-text-muted mb-5 text-sm">
                  PDF parsing isn't perfect. Confirm the structure looks right
                  before generating your journey. You can go back to re-upload
                  if something looks off.
                </p>

                {/* Subject tabs */}
                <div className="flex gap-2 mb-4 overflow-x-auto">
                  {subjects.map((subject, idx) => {
                    const data = parsedData[idx];
                    const hasWarnings =
                      data?.validation.issues.some(
                        (i) => i.type === "warning"
                      ) ?? false;
                    const hasErrors =
                      data?.validation.issues.some(
                        (i) => i.type === "error"
                      ) ?? false;
                    return (
                      <button
                        key={idx}
                        onClick={() => setActiveSubjectIdx(idx)}
                        className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition flex items-center gap-1.5 ${
                          activeSubjectIdx === idx
                            ? "bg-primary text-white"
                            : "bg-secondary/20 text-text-secondary hover:bg-secondary/30"
                        }`}
                      >
                        {subject.name || `Subject ${idx + 1}`}
                        {hasErrors && (
                          <span className="w-2 h-2 rounded-full bg-error shrink-0" />
                        )}
                        {!hasErrors && hasWarnings && (
                          <span className="w-2 h-2 rounded-full bg-warning shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Active subject parse results */}
                {parsedData[activeSubjectIdx] && (
                  <div className="border border-border rounded-xl p-4 mb-4 max-h-72 overflow-y-auto">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono text-text-muted uppercase tracking-wider">
                        Parsed tree
                      </span>
                      <span className="text-xs text-text-muted">
                        {parsedData[activeSubjectIdx].modules.length} modules ·{" "}
                        {parsedData[activeSubjectIdx].modules.reduce(
                          (s, m) => s + m.topics.length,
                          0
                        )}{" "}
                        topics
                      </span>
                    </div>
                    {parsedData[activeSubjectIdx].modules.length === 0 ? (
                      <p className="text-error text-sm flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        No modules detected — try pasting the text or using a
                        different file.
                      </p>
                    ) : (
                      parsedData[activeSubjectIdx].modules.map((mod) => (
                        <ReviewModuleNode key={mod.id} mod={mod} />
                      ))
                    )}
                  </div>
                )}

                {/* Validation issues */}
                {parsedData[activeSubjectIdx]?.validation.issues.length > 0 && (
                  <div className="mb-4 space-y-2">
                    {parsedData[activeSubjectIdx].validation.issues.map(
                      (issue, i) => (
                        <div
                          key={i}
                          className={`flex items-start gap-2 p-2.5 rounded-lg text-xs border ${
                            issue.type === "error"
                              ? "bg-error/10 border-error/30 text-error"
                              : "bg-warning/10 border-warning/30 text-warning"
                          }`}
                        >
                          <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                          <span>{issue.message}</span>
                        </div>
                      )
                    )}
                  </div>
                )}

                {errorMsg && (
                  <div className="bg-error/10 border border-error/30 rounded-lg p-3 text-error text-sm mb-4">
                    {errorMsg}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => goToStep(2)}
                    className="btn btn-ghost flex-1 flex items-center justify-center gap-2"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Re-upload
                  </button>
                  <button
                    onClick={() => goToStep(4)}
                    className="btn btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    Looks Good
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* ============================================================
                STEP 4: Choose Duration & Generate
            ============================================================ */}
            {step === 4 && (
              <motion.div
                key="step-4"
                custom={direction}
                variants={slideVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <h2 className="text-2xl font-bold text-text-primary mb-2">
                  Choose Your Semester Duration
                </h2>
                <p className="text-text-muted mb-6">
                  "I want to finish these{" "}
                  {subjects.filter((s) => s.name.trim()).length} subjects in…"
                </p>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  {[
                    { days: 30, label: "30 Days", desc: "Fast-paced crash" },
                    { days: 45, label: "45 Days", desc: "Standard pace" },
                    { days: 60, label: "2 Months", desc: "Moderate route" },
                    { days: 70, label: "10 Weeks", desc: "Balanced plan" },
                  ].map((option) => (
                    <button
                      key={option.days}
                      onClick={() => {
                        setSelectedDuration(option.days);
                        setIsCustomMode(false);
                      }}
                      className={`p-4 rounded-lg border-2 transition-all text-left ${
                        !isCustomMode && selectedDuration === option.days
                          ? "border-primary bg-primary/15 ring-1 ring-primary/40"
                          : "border-white/10 bg-white/[0.03] hover:border-primary/50 hover:bg-primary/5"
                      }`}
                    >
                      <div className="font-bold text-text-primary">
                        {option.label}
                      </div>
                      <div className="text-sm text-text-muted">{option.desc}</div>
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setIsCustomMode(!isCustomMode)}
                  className="btn btn-secondary w-full mb-4 flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  Choose Custom Duration
                </button>

                {isCustomMode && (
                  <div className="mb-6">
                    <input
                      type="number"
                      min="7"
                      max="365"
                      placeholder="Enter days (minimum 7)"
                      value={customDays}
                      onChange={(e) => setCustomDays(e.target.value)}
                      className="input-premium w-full"
                    />
                  </div>
                )}

                {errorMsg && (
                  <div className="bg-error/10 border border-error/30 rounded-lg p-3 text-error text-sm mb-6">
                    {errorMsg}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => goToStep(3)}
                    className="btn btn-ghost flex-1 flex items-center justify-center gap-2"
                    disabled={isGenerating}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    onClick={handleGenerateJourney}
                    disabled={isGenerating}
                    className="btn btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Generating…
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Generate Journey
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default OnboardingPage;

