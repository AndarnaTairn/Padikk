export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: string; // Lucide icon identifier
}

export const BADGE_LIST: BadgeDefinition[] = [
  {
    id: "first-quest",
    title: "First Step",
    description: "Complete your first study topic.",
    icon: "BookOpen",
  },
  {
    id: "streak-3",
    title: "Habit Starter",
    description: "Maintain a 3-day study streak.",
    icon: "Flame",
  },
  {
    id: "streak-7",
    title: "Consistency Hero",
    description: "Maintain a 7-day study streak.",
    icon: "Zap",
  },
  {
    id: "module-master",
    title: "Module Master",
    description: "Complete every topic in at least one module.",
    icon: "Award",
  },
  {
    id: "halfway-hero",
    title: "Halfway Hero",
    description: "Complete 50% or more of the syllabus topics.",
    icon: "ShieldAlert", // Standard shield
  },
  {
    id: "subject-master",
    title: "Subject Master",
    description: "Complete the entire study journey.",
    icon: "Trophy",
  },
];
