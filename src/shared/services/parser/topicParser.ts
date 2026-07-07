/**
 * topicParser.ts
 *
 * Responsibility: Extract individual topic strings from each module's body text.
 *
 * Input:  RawModule[] from moduleParser (has bodyText, no topics yet)
 * Output: ParsedModule[] — same modules but with topics: string[]
 *
 * This module knows nothing about PDFs or module detection.
 * It only transforms body text into a list of topic strings.
 */

import type { RawModule } from "./moduleParser";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * A module after full parsing — modules + topics extracted.
 * This is the primary type consumed by the rest of the app.
 */
export interface ParsedModule {
  id: string;
  title: string;
  topics: string[];
}

// ---------------------------------------------------------------------------
// Topic extraction strategies
// ---------------------------------------------------------------------------

/**
 * Strategy 1: Bullet / list-item lines.
 * Lines starting with "- ", "* ", "• " or a numbered list ("1. ", "2) ").
 * If at least 30% of non-empty lines in the body are bullet lines, use this.
 */
function extractBulletTopics(lines: string[]): string[] | null {
  const nonEmpty = lines.filter((l) => l.trim().length > 0);
  if (nonEmpty.length === 0) return null;

  const bulletLines = nonEmpty.filter((l) =>
    /^(\s*[-*•]\s+|\s*\d+[.)]\s+)/.test(l)
  );

  if (bulletLines.length / nonEmpty.length < 0.3) return null;

  return bulletLines
    .map((l) => l.replace(/^[\s\-*•]+/, "").replace(/^\d+[.)]\s*/, "").trim())
    .filter((t) => t.length >= 3);
}

/**
 * Strategy 2: Non-empty lines, treating each line as a topic.
 * Used when no bullet structure is found but lines are short enough
 * to be individual topics (median length ≤ 80 chars).
 */
function extractLineTopics(lines: string[]): string[] | null {
  const nonEmpty = lines.filter((l) => l.trim().length >= 3);
  if (nonEmpty.length === 0) return null;

  // Calculate median line length
  const lengths = nonEmpty.map((l) => l.trim().length).sort((a, b) => a - b);
  const median = lengths[Math.floor(lengths.length / 2)];

  if (median > 100) return null; // lines are too long — probably paragraphs

  return nonEmpty.map((l) => cleanTopic(l));
}

/**
 * Strategy 3: Comma-separated topics within a single paragraph.
 * Used when the body is one long run-on sentence with topics as CSV.
 * Only applied if the body has very few newlines.
 */
function extractCommaSeparatedTopics(bodyText: string): string[] | null {
  const lines = bodyText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length > 6) return null; // not a paragraph body

  const combined = bodyText.replace(/\r?\n/g, " ").trim();
  const parts = combined.split(/[,;]\s*/);

  if (parts.length < 2) return null;

  const cleaned = parts.map(cleanTopic).filter((t) => t.length >= 3);
  return cleaned.length >= 2 ? cleaned : null;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Strips common noise from topic strings:
 * - Leading/trailing whitespace
 * - Leading list markers (-, *, •, digits)
 * - Trailing punctuation (., ;, :)
 * - Parenthetical references like "(2 hrs)" or "[CO3]"
 */
function cleanTopic(raw: string): string {
  return raw
    .trim()
    .replace(/^[-*•]\s*/, "")
    .replace(/^\d+[.)]\s*/, "")
    .replace(/\s*\(\d+\s*(hr|hrs|hours?|L)\)/gi, "")
    .replace(/\s*\[CO\d+\]/gi, "")
    .replace(/[.;:]$/, "")
    .trim();
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Extracts topics from each module's body text using a strategy cascade:
 * 1. Bullet / numbered list lines
 * 2. Short individual lines
 * 3. Comma/semicolon separated paragraph
 * 4. Fallback: split on sentence boundaries
 *
 * Modules that yield no topics are kept with an empty array — the validator
 * will flag them as warnings later.
 */
export function parseTopics(rawModules: RawModule[]): ParsedModule[] {
  return rawModules.map((mod) => {
    const lines = mod.bodyText.split(/\r?\n/);

    // Try strategies in order
    const topics =
      extractBulletTopics(lines) ??
      extractLineTopics(lines) ??
      extractCommaSeparatedTopics(mod.bodyText) ??
      fallbackSentenceSplit(mod.bodyText);

    return {
      id: mod.id,
      title: mod.title,
      topics: deduplicateTopics(topics),
    };
  });
}

/**
 * Last-resort: split on sentence boundaries and treat each sentence as a topic.
 */
function fallbackSentenceSplit(bodyText: string): string[] {
  return bodyText
    .split(/(?<=[.!?])\s+/)
    .map(cleanTopic)
    .filter((t) => t.length >= 5);
}

/**
 * Removes exact duplicate topics (case-insensitive) while preserving order.
 */
function deduplicateTopics(topics: string[]): string[] {
  const seen = new Set<string>();
  return topics.filter((t) => {
    const key = t.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
