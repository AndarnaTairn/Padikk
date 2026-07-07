/**
 * syllabusParser.ts
 *
 * Responsibility: Orchestrate the full parsing pipeline.
 * This file contains NO parsing logic — it only composes the stages.
 *
 * Pipeline:
 *   File → pdfExtractor → textCleaner → moduleParser → topicParser → validator
 *
 * Also exposes createSubjectFromModules() which converts ParsedModule[]
 * into the Subject type consumed by the rest of the app.
 */

import type { Module, Subject, Topic } from "../../types";

import { extractTextFromFile } from "./pdfExtractor";
import type { ExtractionResult } from "./pdfExtractor";

import { cleanText } from "./textCleaner";
import { parseModules } from "./moduleParser";
import type { RawModule } from "./moduleParser";

import { parseTopics } from "./topicParser";
import type { ParsedModule } from "./topicParser";

import { validate } from "./validator";
import type { ValidationResult } from "./validator";

// Re-export types so callers only need to import from one place.
export type { ExtractionResult, RawModule, ParsedModule, ValidationResult };

// ---------------------------------------------------------------------------
// Staged pipeline result
// ---------------------------------------------------------------------------

/**
 * The full result of running the parsing pipeline.
 * Every intermediate stage is preserved so the debug page (and future
 * tooling) can display exactly what happened at each step.
 */
export interface PipelineResult {
  raw: ExtractionResult;
  cleaned: string;
  rawModules: RawModule[];
  modules: ParsedModule[];
  validation: ValidationResult;
}

// ---------------------------------------------------------------------------
// Timing helper
// ---------------------------------------------------------------------------

/**
 * Wraps an async function and returns both its result and the wall-clock
 * duration in milliseconds.
 */
async function timed<T>(
  fn: () => Promise<T>
): Promise<{ result: T; ms: number }> {
  const start = performance.now();
  const result = await fn();
  const ms = Math.round(performance.now() - start);
  return { result, ms };
}

/**
 * Wraps a synchronous function and returns both its result and the
 * wall-clock duration in milliseconds.
 */
function timedSync<T>(fn: () => T): { result: T; ms: number } {
  const start = performance.now();
  const result = fn();
  const ms = Math.round(performance.now() - start);
  return { result, ms };
}

// ---------------------------------------------------------------------------
// Timing metrics type
// ---------------------------------------------------------------------------

export interface PipelineTimings {
  extractionMs: number;
  cleaningMs: number;
  moduleDetectionMs: number;
  topicDetectionMs: number;
  validationMs: number;
  totalMs: number;
}

// ---------------------------------------------------------------------------
// Public orchestrator
// ---------------------------------------------------------------------------

/**
 * Runs the full parsing pipeline on a file.
 *
 * Returns both the staged results (for debugging) and timing metrics
 * (for performance analysis).
 *
 * @throws if file extraction fails (caller should handle)
 */
export async function parseSyllabus(file: File): Promise<{
  pipeline: PipelineResult;
  timings: PipelineTimings;
}> {
  const totalStart = performance.now();

  // Stage 1: Extract raw text
  const { result: raw, ms: extractionMs } = await timed(() =>
    extractTextFromFile(file)
  );

  // Stage 2: Clean text
  const { result: cleaned, ms: cleaningMs } = timedSync(() =>
    cleanText(raw.text)
  );

  // Stage 3: Detect modules
  const { result: rawModules, ms: moduleDetectionMs } = timedSync(() =>
    parseModules(cleaned)
  );

  // Stage 4: Extract topics from each module
  const { result: modules, ms: topicDetectionMs } = timedSync(() =>
    parseTopics(rawModules)
  );

  // Stage 5: Validate
  const { result: validation, ms: validationMs } = timedSync(() =>
    validate(modules)
  );

  const totalMs = Math.round(performance.now() - totalStart);

  return {
    pipeline: { raw, cleaned, rawModules, modules, validation },
    timings: {
      extractionMs,
      cleaningMs,
      moduleDetectionMs,
      topicDetectionMs,
      validationMs,
      totalMs,
    },
  };
}

/**
 * Runs stages 2–5 of the pipeline on already-extracted text.
 *
 * Use this instead of parseSyllabus() when the text has already been read
 * from the file (e.g. during the onboarding upload preview), so that
 * PDF.js extraction is not run a second time.
 */
export function parseSyllabusFromText(text: string): {
  pipeline: Omit<PipelineResult, "raw"> & { raw: ExtractionResult };
  timings: PipelineTimings;
} {
  const totalStart = performance.now();

  const raw: ExtractionResult = { text, pageCount: 1 };

  const { result: cleaned, ms: cleaningMs } = timedSync(() => cleanText(text));
  const { result: rawModules, ms: moduleDetectionMs } = timedSync(() =>
    parseModules(cleaned)
  );
  const { result: modules, ms: topicDetectionMs } = timedSync(() =>
    parseTopics(rawModules)
  );
  const { result: validation, ms: validationMs } = timedSync(() =>
    validate(modules)
  );

  const totalMs = Math.round(performance.now() - totalStart);

  return {
    pipeline: { raw, cleaned, rawModules, modules, validation },
    timings: {
      extractionMs: 0,
      cleaningMs,
      moduleDetectionMs,
      topicDetectionMs,
      validationMs,
      totalMs,
    },
  };
}

// ---------------------------------------------------------------------------
// Subject builder (used by onboarding + journey planner)
// ---------------------------------------------------------------------------

type Difficulty = "easy" | "medium" | "hard";

/**
 * Converts validated ParsedModule[] into a Subject object for the journey.
 * Assigns XP, difficulty, and estimated duration based on topic text length.
 *
 * This is the bridge between the parser domain and the journey domain.
 */
export function createSubjectFromModules(
  subjectName: string,
  parsedModules: ParsedModule[]
): Subject {
  const subjectId = `subject-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const modules: Module[] = parsedModules.map((mod) => {
    const topics: Topic[] = mod.topics.map((topicText, idx) => {
      const cleanTitle = topicText.trim();
      const length = cleanTitle.length;

      let difficulty: Difficulty = "medium";
      let xp = 20;
      let estimatedMinutes = 30;

      if (length < 15) {
        difficulty = "easy";
        xp = 10;
        estimatedMinutes = 15;
      } else if (length > 30 || idx % 4 === 0) {
        difficulty = "hard";
        xp = 30;
        estimatedMinutes = 45;
      }

      return {
        id: `topic-${idx}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: cleanTitle,
        moduleId: mod.id,
        subjectId,
        completed: false,
        completedAt: null,
        xp,
        estimatedMinutes,
        difficulty,
      };
    });

    return {
      id: mod.id,
      title: mod.title,
      topics,
    };
  });

  return {
    id: subjectId,
    name: subjectName,
    modules,
  };
}
