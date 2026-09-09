import type { DayPlan } from "../../shared/types";

export type WormMood = "idle" | "cheer" | "sleep" | "read" | "wow";

export type JourneyNodeState = "completed" | "today" | "locked" | "missed";

export type JourneyNodeKind = "start" | "standard" | "milestone" | "chest" | "trophy";

export interface JourneyNode extends DayPlan {
  x: number;
  y: number;
  state: JourneyNodeState;
  kind: JourneyNodeKind;
  isMissed: boolean;
  hasMascot: boolean;
  mascotMood: WormMood;
  mascotMessage?: string;
  mapProgress: number;
}

export interface JourneyPathSegments {
  completed: string[];
  upcoming: string[];
}
