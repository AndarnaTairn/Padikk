export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Topic {
  id: string;
  title: string;
  moduleId: string;
  subjectId: string; // Reference to which subject this topic belongs to
  completed: boolean;
  completedAt: string | null; // ISO timestamp when completed, or null
  xp: number;
  estimatedMinutes: number;
  difficulty: Difficulty;
}

export interface Module {
  id: string;
  title: string;
  topics: Topic[];
}

export interface Subject {
  id: string;
  name: string;
  modules: Module[]; // All modules for this subject
}

export interface DayPlan {
  dayNumber: number; // 1-indexed day of the journey
  date: string;       // YYYY-MM-DD representation
  topics: Topic[];    // Topics assigned to this day (mix of subjects)
  completed: boolean; // True if all topics of the day are completed
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;        // Lucide icon name (e.g., 'Award', 'Flame')
  earned: boolean;
  earnedAt: string | null; // ISO timestamp when unlocked, or null
}

export interface JourneyState {
  subjects: Subject[]; // Multiple subjects in the semester
  duration: number; // Duration in total calendar days
  createdAt: string; // ISO timestamp when journey was created
  streak: number;
  longestStreak: number;
  totalXP: number;
  completedTopics: number;
  completedModules: number;
  unlockedBadges: string[]; // List of Badge IDs
  dayPlans: DayPlan[];
  lastActiveDate: string | null; // YYYY-MM-DD when the user was last active
  currentSimulatedDate?: string; // YYYY-MM-DD (For Dev Mode override, defaults to real today)
}

export * from './studyLibrary';
