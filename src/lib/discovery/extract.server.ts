/**
 * Document text extraction (server-only).
 *
 * Supports .txt (direct decode), .docx (mammoth) and .pdf (pdfjs-dist).
 * Both heavy parsers are dynamically imported inside their branch so a
 * missing/failed parser degrades to a per-file error instead of breaking
 * the whole server module at load time.
 *
 * Never invents text: on any parse failure this throws with a plain message
 * and the caller marks the file `failed` with that message.
 */
import type { DiscoverySegment } from "./types.ts";

export type ExtractedDocument = {
  content: string;
  segments: DiscoverySegment[];
};

function segmentsFromParagraphs(paragraphs: string[]): DiscoverySegment[] {
  return paragraphs
    .map((p) => p.trim())
    .filter((p) => p.length > 0)
    .map((text) => ({ start: null, end: null, page: null, text }));
}

async function extractTxt(bytes: Buffer): Promise<ExtractedDocument> {
  const content = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  return { content, segments: segmentsFromParagraphs(content.split(/\n\s*\n/)) };
}

async function extractDocx(bytes: Buffer): Promise<ExtractedDocument> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer: bytes });
  const content = (result.value ?? "").trim();
  if (!content) {
    throw new Error("no readable text found in this .docx file");
  }
  return { content, segments: segmentsFromParagraphs(content.split(/\n/)) };
}

async function extractPdf(bytes: Buffer): Promise<ExtractedDocument> {
  // The legacy build is the Node-supported entry (the default build
  // requires newer JS APIs than Node provides and fails at parse time).
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
  const segments: DiscoverySegment[] = [];
  const pages: string[] = [];
  for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
    const page = await doc.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    pages.push(pageText);
    if (pageText) {
      segments.push({ start: null, end: null, page: pageNum, text: pageText });
    }
  }
  const content = pages.filter(Boolean).join("\n\n");
  if (!content) {
    throw new Error(
      "no readable text found in this PDF — it may be a scanned image; " +
        "OCR is not available yet",
    );
  }
  return { content, segments };
}

/**
 * Extract text from a document file. `name` decides the parser by extension.
 * Throws Error with a user-facing message on failure.
 */
export async function extractDocumentText(name: string, bytes: Buffer): Promise<ExtractedDocument> {
  const lower = name.toLowerCase();
  if (/\.(txt|csv|eml|md|html|json|xml)$/i.test(lower)) return extractTxt(bytes);
  if (lower.endsWith(".docx")) return extractDocx(bytes);
  if (lower.endsWith(".pdf")) return extractPdf(bytes);
  throw new Error(`unsupported document type: ${name}`);
}
