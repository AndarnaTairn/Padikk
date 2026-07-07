import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";

// Initialize the PDF.js worker once at module load time.
// This is the only place the worker should be configured.
GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

/**
 * The result of a PDF (or plain text) extraction.
 * pageCount is 1 for plain text files.
 */
export interface ExtractionResult {
  text: string;
  pageCount: number;
}

/**
 * Extracts raw text from a PDF file using pdfjs-dist.
 * Joins page text with newlines so page boundaries are preserved
 * as blank lines for downstream cleaners to strip.
 *
 * Responsibility: File → raw text only. No cleaning, no parsing.
 */
async function extractFromPdf(file: File): Promise<ExtractionResult> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await getDocument({ data: arrayBuffer }).promise;
  const pageCount = pdf.numPages;

  // Fetch all pages in parallel instead of sequentially.
  const pageNumbers = Array.from({ length: pageCount }, (_, i) => i + 1);
  const chunks = await Promise.all(
    pageNumbers.map(async (pageNumber) => {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();

      // Each item in textContent.items is either a TextItem (has .str) or
      // a TextMarkedContent (no .str). We only want real text items.
      return textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");
    })
  );

  return {
    text: chunks.join("\n"),
    pageCount,
  };
}

/**
 * Reads a plain-text file and wraps it as an ExtractionResult.
 * pageCount is always 1 for text files.
 */
async function extractFromTextFile(file: File): Promise<ExtractionResult> {
  const text = await file.text();
  return { text, pageCount: 1 };
}

/**
 * Extracts raw text from any supported file type (PDF or TXT).
 * This is the only public function of this module.
 *
 * @throws if the file cannot be read (caller should handle)
 */
export async function extractTextFromFile(
  file: File
): Promise<ExtractionResult> {
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  if (isPdf) {
    return extractFromPdf(file);
  }

  return extractFromTextFile(file);
}
