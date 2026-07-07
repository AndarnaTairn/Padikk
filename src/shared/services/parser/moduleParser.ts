/**
 * moduleParser.ts
 *
 * Responsibility: Detect module-level headers in cleaned text and split the
 * text into discrete module segments.
 *
 * Input:  Clean text string from textCleaner
 * Output: RawModule[] — each with a title and raw body text (topics not yet parsed)
 *
 * This module knows nothing about PDFs, files, or topics.
 * It only identifies where modules begin and what body text belongs to each.
 */

import { nanoid } from "./nanoid";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * A module segment before topic extraction.
 * The bodyText contains everything between this header and the next.
 * topicParser will later convert bodyText → string[].
 */
export interface RawModule {
  id: string;
  title: string;
  bodyText: string;
}

// ---------------------------------------------------------------------------
// Module header detection
// ---------------------------------------------------------------------------

/**
 * The primary regex that matches explicit module/unit/chapter headings.
 *
 * Matches (case-insensitive, line start):
 *   "Module 1"         "Module I"         "MODULE 2"
 *   "Unit 3"           "UNIT III"         "Chapter 4"
 *   "Module 1:"        "Module 1 –"       "Module 1 - Introduction"
 *   "MODULE I: AI"     "UNIT 2: Search"
 *
 * Intentionally strict — we want high precision over high recall here.
 * The fallback heuristic below handles unlabelled uppercase headings.
 */
const MODULE_HEADER_REGEX =
  /^(module|unit|chapter|part|section|block)\s+([IVXLCDM]+|\d+)\s*[:\-–—.]?\s*(.*)?$/i;

/**
 * Roman numerals pattern — used to validate roman numeral module numbers.
 */
const ROMAN_NUMERAL_REGEX = /^[IVXLCDM]+$/i;

/**
 * Returns true if the line is a well-formed module header.
 */
function isModuleHeader(line: string): boolean {
  return MODULE_HEADER_REGEX.test(line.trim());
}

/**
 * Returns true if the line looks like an ALL-CAPS title that could be a
 * module heading — used only when no explicit module labels are found.
 *
 * Conditions:
 * - Between 3 and 60 characters (too short = noise, too long = content)
 * - All uppercase letters (ignoring spaces, digits, colons, dashes)
 * - Contains at least two alpha characters
 * - Does NOT start with a bullet or list marker
 */
function isUppercaseFallbackHeader(line: string): boolean {
  const t = line.trim();
  if (t.length < 3 || t.length > 60) return false;
  if (/^[-*•]/.test(t)) return false;

  const alphaOnly = t.replace(/[^a-zA-Z]/g, "");
  if (alphaOnly.length < 2) return false;

  return alphaOnly === alphaOnly.toUpperCase();
}

/**
 * Extracts a clean title from a matched module header line.
 * Strips the "Module X:" prefix and returns just the name portion,
 * or falls back to the full trimmed line.
 */
function extractTitle(line: string): string {
  const match = line.trim().match(MODULE_HEADER_REGEX);
  if (!match) return line.trim();

  const keyword = match[1]; // "Module", "Unit", …
  const number = match[2];  // "1", "I", "III", …
  const rest = (match[3] ?? "").trim();

  // Convert roman numerals to arabic for consistent display
  const displayNumber = ROMAN_NUMERAL_REGEX.test(number)
    ? romanToArabic(number)
    : number;

  const base = `${keyword} ${displayNumber}`;
  return rest ? `${base}: ${rest}` : base;
}

/**
 * Converts a roman numeral string (I, II, III, IV, …) to an arabic number.
 * Only handles values up to 50 (sufficient for academic syllabi).
 */
function romanToArabic(roman: string): string {
  const map: Record<string, number> = {
    I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000,
  };
  const upper = roman.toUpperCase();
  let result = 0;
  for (let i = 0; i < upper.length; i++) {
    const curr = map[upper[i]] ?? 0;
    const next = map[upper[i + 1]] ?? 0;
    result += curr < next ? -curr : curr;
  }
  return result > 0 ? String(result) : roman;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Splits cleaned text into RawModule segments.
 *
 * Algorithm:
 * 1. Try to detect explicit module headers (Module 1, Unit I, etc.)
 * 2. If none found, fall back to uppercase line detection
 * 3. If still none, wrap the entire text in a single fallback module
 *
 * The bodyText of each module is everything between that header line
 * and the start of the next header.
 */
export function parseModules(cleanedText: string): RawModule[] {
  if (!cleanedText.trim()) return [];

  const lines = cleanedText.split(/\r?\n/);
  const modules: RawModule[] = [];

  // --- Pass 1: Try explicit module headers ---
  let currentTitle: string | null = null;
  let currentBody: string[] = [];
  let foundExplicit = false;

  const flushModule = () => {
    if (currentTitle !== null) {
      modules.push({
        id: `mod-${nanoid()}`,
        title: currentTitle,
        bodyText: currentBody.join("\n").trim(),
      });
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (isModuleHeader(trimmed)) {
      foundExplicit = true;
      flushModule();
      currentTitle = extractTitle(trimmed);
      currentBody = [];
    } else {
      if (currentTitle !== null) {
        currentBody.push(line);
      }
      // Lines before first header are silently discarded in pass 1
    }
  }
  flushModule();

  if (foundExplicit && modules.length > 0) {
    return modules;
  }

  // --- Pass 2: Fallback to uppercase heading detection ---
  const fallbackModules: RawModule[] = [];
  let fbTitle: string | null = null;
  let fbBody: string[] = [];

  const flushFallback = () => {
    if (fbTitle !== null && fbBody.some((l) => l.trim().length > 0)) {
      fallbackModules.push({
        id: `mod-${nanoid()}`,
        title: fbTitle,
        bodyText: fbBody.join("\n").trim(),
      });
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (isUppercaseFallbackHeader(trimmed)) {
      flushFallback();
      fbTitle = trimmed;
      fbBody = [];
    } else {
      fbBody.push(line);
    }
  }
  flushFallback();

  if (fallbackModules.length > 0) {
    return fallbackModules;
  }

  // --- Pass 3: No structure found — single module fallback ---
  return [
    {
      id: `mod-${nanoid()}`,
      title: "Syllabus",
      bodyText: cleanedText.trim(),
    },
  ];
}
