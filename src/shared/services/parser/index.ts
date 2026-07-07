/**
 * Parser public API index.
 *
 * All external code (onboarding, debug page, planner) should import
 * from here — never from individual stage files directly.
 * This lets us refactor internals without touching callers.
 */

// Main orchestrator + types
export {
  parseSyllabus,
  parseSyllabusFromText,
  createSubjectFromModules,
} from "./syllabusParser";

export type {
  PipelineResult,
  PipelineTimings,
  ExtractionResult,
  RawModule,
  ParsedModule,
  ValidationResult,
} from "./syllabusParser";

// Individual stage functions — exported for the debug page
export { extractTextFromFile } from "./pdfExtractor";
export { cleanText } from "./textCleaner";
export { parseModules } from "./moduleParser";
export { parseTopics } from "./topicParser";
export { validate } from "./validator";
export type { ValidationIssue } from "./validator";
