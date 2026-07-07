/**
 * textCleaner.ts
 *
 * Responsibility: Normalize raw extracted text into clean, readable text.
 * Input:  Raw string from pdfExtractor
 * Output: Clean string ready for module/topic parsing
 *
 * This module is pure — no I/O, no side effects, no imports.
 * Every transformation is reversible and independently testable.
 */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Detects lines that appear so frequently they are almost certainly
 * repeated headers, footers, or university name watermarks.
 * Threshold: any line appearing on more than 25% of "pages" (we approximate
 * by counting blank-line-separated blocks).
 */
function buildRepeatedLineSet(lines: string[]): Set<string> {
  const frequency: Record<string, number> = {};

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length < 3) continue; // skip tiny lines

    // Only track candidate header/footer lines (short enough to be one)
    if (trimmed.length <= 80) {
      frequency[trimmed] = (frequency[trimmed] ?? 0) + 1;
    }
  }

  const totalLines = lines.length;
  const threshold = Math.max(3, Math.floor(totalLines * 0.08));

  const repeated = new Set<string>();
  for (const [line, count] of Object.entries(frequency)) {
    if (count >= threshold) {
      repeated.add(line);
    }
  }

  return repeated;
}

/**
 * Returns true if the line looks like a standalone page number.
 * Matches: "1", "Page 1", "Page 1 of 12", "- 3 -", "1 of 12", etc.
 */
function isPageNumber(line: string): boolean {
  return /^[-–—]?\s*(page\s*)?\d+(\s*(of|\/)\s*\d+)?\s*[-–—]?$/i.test(line);
}

/**
 * Returns true if the line is a university / institution stamp that commonly
 * appears in KTU and similar university PDFs.
 * Examples: "APJ Abdul Kalam Technological University", "KTU B.Tech Syllabus"
 */
function isUniversityStamp(line: string): boolean {
  return /ktu|technological university|university syllabus|b\.?tech|m\.?tech|b\.?e\b/i.test(
    line
  );
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Normalizes raw extracted text into clean, readable text.
 *
 * Transformations applied (in order):
 * 1. Split into lines
 * 2. Remove standalone page numbers
 * 3. Remove repeated header/footer lines (frequency-detected)
 * 4. Remove KTU / university stamp lines
 * 5. Normalize bullets and dashes to a consistent "- " prefix
 * 6. Collapse multiple consecutive blank lines to one
 * 7. Normalize multiple spaces to single space within lines
 * 8. Trim leading/trailing whitespace on each line
 */
export function cleanText(raw: string): string {
  if (!raw || !raw.trim()) return "";

  const lines = raw.split(/\r?\n/);
  const repeatedLines = buildRepeatedLineSet(lines);

  const cleaned: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // Skip page numbers
    if (isPageNumber(trimmed)) continue;

    // Skip repeated header/footer lines
    if (repeatedLines.has(trimmed)) continue;

    // Skip university / syllabus stamp lines
    if (trimmed.length > 0 && isUniversityStamp(trimmed)) continue;

    // Normalize inconsistent bullets (•, ▪, ◦, *, ·) to "- "
    const normalized = trimmed
      .replace(/^[•▪◦·]\s*/, "- ")  // bullet characters
      .replace(/^\*\s+/, "- ")        // markdown star bullet
      .replace(/^–\s*/, "- ")         // en-dash
      .replace(/^—\s*/, "- ")         // em-dash
      .replace(/  +/g, " ");          // collapse multiple spaces

    cleaned.push(normalized);
  }

  // Collapse 3+ consecutive blank lines into a single blank line
  const collapsed: string[] = [];
  let blankCount = 0;

  for (const line of cleaned) {
    if (line === "") {
      blankCount++;
      if (blankCount <= 1) collapsed.push(line);
    } else {
      blankCount = 0;
      collapsed.push(line);
    }
  }

  return collapsed.join("\n").trim();
}
