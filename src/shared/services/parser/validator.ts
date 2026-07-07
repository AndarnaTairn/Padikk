/**
 * validator.ts
 *
 * Responsibility: Validate a parsed module/topic list and surface issues
 * that indicate bad parses before the user generates their journey.
 *
 * Input:  ParsedModule[] from topicParser
 * Output: ValidationResult — issues list + (optionally cleaned) modules
 *
 * All checks produce either 'warning' (non-fatal) or 'error' (fatal).
 * The caller decides whether to block the user based on .valid.
 */

import type { ParsedModule } from "./topicParser";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ValidationIssue {
  type: "warning" | "error";
  moduleId?: string;       // which module the issue relates to (if applicable)
  moduleTitle?: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;           // false if any 'error' level issues exist
  issues: ValidationIssue[];
  modules: ParsedModule[];  // may be cleaned up (duplicates removed, etc.)
}

// ---------------------------------------------------------------------------
// Individual checks
// ---------------------------------------------------------------------------

/**
 * Check: No modules detected at all.
 */
function checkNoModules(
  modules: ParsedModule[],
  issues: ValidationIssue[]
): void {
  if (modules.length === 0) {
    issues.push({
      type: "error",
      message:
        "No modules detected. The file may be scanned/image-based, or the format is not recognised.",
    });
  }
}

/**
 * Check: Modules with zero topics.
 */
function checkEmptyModules(
  modules: ParsedModule[],
  issues: ValidationIssue[]
): void {
  for (const mod of modules) {
    if (mod.topics.length === 0) {
      issues.push({
        type: "warning",
        moduleId: mod.id,
        moduleTitle: mod.title,
        message: `"${mod.title}" has no topics. The body text may not have been parsed correctly.`,
      });
    }
  }
}

/**
 * Check: Suspiciously high topic count (> 40 per module).
 * Usually means the parser is treating every sentence/line as a topic.
 */
function checkOverparsedModules(
  modules: ParsedModule[],
  issues: ValidationIssue[]
): void {
  for (const mod of modules) {
    if (mod.topics.length > 40) {
      issues.push({
        type: "warning",
        moduleId: mod.id,
        moduleTitle: mod.title,
        message: `"${mod.title}" has ${mod.topics.length} topics, which is unusually high. The parser may be over-splitting the text.`,
      });
    }
  }
}

/**
 * Check: Topics that are too short to be meaningful (< 4 characters).
 * These are typically parsing artifacts.
 */
function checkGarbageTopics(
  modules: ParsedModule[],
  issues: ValidationIssue[]
): void {
  for (const mod of modules) {
    const garbage = mod.topics.filter((t) => t.trim().length < 4);
    if (garbage.length > 0) {
      issues.push({
        type: "warning",
        moduleId: mod.id,
        moduleTitle: mod.title,
        message: `"${mod.title}" contains ${garbage.length} very short topic(s) that look like parsing artifacts: ${garbage.slice(0, 3).map((t) => `"${t}"`).join(", ")}`,
      });
    }
  }
}

/**
 * Check: Duplicate topic names across the entire syllabus.
 * Intra-module duplicates are already removed by topicParser.
 */
function checkCrossDuplicateTopics(
  modules: ParsedModule[],
  issues: ValidationIssue[]
): void {
  const seen = new Map<string, string>(); // normalised topic → first module title

  for (const mod of modules) {
    for (const topic of mod.topics) {
      const key = topic.toLowerCase().trim();
      if (seen.has(key)) {
        issues.push({
          type: "warning",
          moduleId: mod.id,
          moduleTitle: mod.title,
          message: `Topic "${topic}" appears in both "${seen.get(key)}" and "${mod.title}".`,
        });
      } else {
        seen.set(key, mod.title);
      }
    }
  }
}

/**
 * Check: Total topic count is very low (< 3) for the whole syllabus.
 * Suggests the file is mostly images or the parser completely failed.
 */
function checkTotalTopics(
  modules: ParsedModule[],
  issues: ValidationIssue[]
): void {
  const total = modules.reduce((sum, m) => sum + m.topics.length, 0);
  if (total > 0 && total < 3) {
    issues.push({
      type: "warning",
      message: `Only ${total} topic(s) were detected across the entire syllabus. The file may be mostly image-based or the format is unusual.`,
    });
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Validates parsed modules and returns a structured result.
 *
 * The returned `modules` field is a cleaned copy with garbage topics
 * (< 4 chars) stripped out so the onboarding review shows clean data.
 */
export function validate(modules: ParsedModule[]): ValidationResult {
  const issues: ValidationIssue[] = [];

  checkNoModules(modules, issues);
  checkEmptyModules(modules, issues);
  checkOverparsedModules(modules, issues);
  checkGarbageTopics(modules, issues);
  checkCrossDuplicateTopics(modules, issues);
  checkTotalTopics(modules, issues);

  // Clean: remove garbage topics from the output
  const cleanedModules: ParsedModule[] = modules.map((mod) => ({
    ...mod,
    topics: mod.topics.filter((t) => t.trim().length >= 4),
  }));

  const hasErrors = issues.some((i) => i.type === "error");

  return {
    valid: !hasErrors,
    issues,
    modules: cleanedModules,
  };
}
