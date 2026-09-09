import type { Subject, Module, Topic, Difficulty } from './index';

// ─── Resource Types ───────────────────────────────────────────────────────────

export type ResourceType =
  | 'notes'
  | 'videos'
  | 'pyqs'
  | 'references'
  | 'quiz'
  | 'flashcards'
  | 'ai_summary';

export interface Resource {
  id: string;
  type: ResourceType;
  title: string;
  url?: string;
  content?: string;
  isPremium: boolean;
  isAvailable: boolean;
}

// ─── Subject Hierarchy ────────────────────────────────────────────────────────

export type SubjectType = 'core' | 'elective' | 'lab';

export interface LibraryTopic {
  id: string;
  title: string;
  estimatedMinutes: number;
  difficulty: Difficulty;
  xp: number;
  resources: Resource[];
}

export interface LibraryModule {
  id: string;
  title: string;
  topics: LibraryTopic[];
}

export interface LibrarySubject {
  id: string;
  name: string;
  type: SubjectType;
  modules: LibraryModule[];
}

// ─── Elective Groups ──────────────────────────────────────────────────────────

/** A slot where the student picks exactly one subject from the available options. */
export interface ElectiveGroup {
  id: string;
  /** Display label shown in the picker, e.g. "Professional Elective 1" */
  label: string;
  options: LibrarySubject[];
}

// ─── Institutional Hierarchy ──────────────────────────────────────────────────

export interface Branch {
  id: string;
  /** Full branch name, e.g. "Computer Science and Engineering" */
  name: string;
  /** Short name, e.g. "CSE" */
  shortName: string;
  /** Mandatory subjects — auto-included in every journey for this branch */
  core: LibrarySubject[];
  /** Lab/practical subjects — auto-included, not shown as choices */
  labs: LibrarySubject[];
  /** Groups where the student must choose one subject per group */
  electiveGroups: ElectiveGroup[];
}

export interface Semester {
  id: string;
  /** Semester number 1–8 */
  number: number;
  /** Display label, e.g. "Semester 7" */
  label: string;
  branches: Branch[];
}

export interface Scheme {
  id: string;
  /** e.g. "2019 Scheme" */
  name: string;
  semesters: Semester[];
}

export interface University {
  id: string;
  /** Short name, e.g. "KTU" */
  name: string;
  /** Full name, e.g. "APJ Abdul Kalam Technological University" */
  fullName: string;
  schemes: Scheme[];
}

// ─── Utility Functions ────────────────────────────────────────────────────────

/**
 * Maps a LibrarySubject to the journey-runtime Subject type.
 * This is the only bridge between Study Library data and the Journey Generator.
 */
export function toSubject(librarySubject: LibrarySubject): Subject {
  const modules: Module[] = librarySubject.modules.map((lm): Module => ({
    id: lm.id,
    title: lm.title,
    topics: lm.topics.map((lt): Topic => ({
      id: lt.id,
      title: lt.title,
      moduleId: lm.id,
      subjectId: librarySubject.id,
      completed: false,
      completedAt: null,
      xp: lt.xp,
      estimatedMinutes: lt.estimatedMinutes,
      difficulty: lt.difficulty,
    })),
  }));

  return {
    id: librarySubject.id,
    name: librarySubject.name,
    modules,
  };
}

/**
 * Calculates a smart default study duration from a list of subjects.
 * Targets approximately 2 hours (120 minutes) of study per day.
 * Result is clamped between 30 and 120 days.
 */
export function smartDuration(subjects: LibrarySubject[]): number {
  const allTopics = subjects.flatMap(s => s.modules.flatMap(m => m.topics));

  if (allTopics.length === 0) return 45;

  const totalMinutes = allTopics.reduce((sum, t) => sum + t.estimatedMinutes, 0);
  const avgMinutesPerTopic = totalMinutes / allTopics.length;
  const duration = Math.ceil((allTopics.length * avgMinutesPerTopic) / 120);

  return Math.min(120, Math.max(30, duration));
}
