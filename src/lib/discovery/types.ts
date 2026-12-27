/**
 * Shared discovery types + upload limits.
 *
 * Pure module (no imports): safe to import from client components, server
 * functions and tests alike. Keep it dependency-free.
 */

export type DiscoveryKind = "document" | "audio" | "video";

export type DiscoveryFileStatus =
  "uploading" | "processing" | "ready" | "failed" | "transcription_unavailable";

/** One locatable slice of extracted text or transcript. */
export type DiscoverySegment = {
  /** Seconds into the audio/video, or null for documents. */
  start: number | null;
  end: number | null;
  /** PDF page number (1-based), or null. */
  page: number | null;
  text: string;
};

export type DiscoverySetSummary = {
  id: string;
  matterId: string | null;
  title: string;
  createdAt: string;
  fileCount: number;
  readyCount: number;
  failedCount: number;
};

export type DiscoveryFileRow = {
  id: string;
  setId: string;
  name: string;
  mimeType: string;
  kind: DiscoveryKind;
  docClass: "discovery" | "minutes" | "grand_jury_minutes";
  sizeBytes: number;
  status: DiscoveryFileStatus;
  error: string | null;
  createdAt: string;
  originalStorageStatus: "stored" | "not_configured" | "failed" | "deleted";
};

export type DiscoveryFileText = {
  fileId: string;
  content: string;
  segments: DiscoverySegment[];
  source: "extracted" | "transcribed";
};

/** A finding from cross-modal contradiction analysis (PR2). */
export type FindingKind =
  | "date_conflict"
  | "time_conflict"
  | "person_conflict"
  | "location_conflict"
  | "statement_conflict";

export type FindingSeverity = "high" | "medium" | "low";

export type FindingSource = {
  fileId: string;
  fileName: string;
  /** Human locator: "p. 3" for documents, "12:34" for audio/video. */
  locator: string;
  /** Exact quote from the source material. */
  quote: string;
};

export type DiscoveryFinding = {
  id: string;
  kind: FindingKind;
  severity: FindingSeverity;
  title: string;
  /** One-line explanation of why this matters. */
  explanation: string;
  sources: FindingSource[];
};

/** One dated claim, for the timeline view (PR2). */
export type TimelineEvent = {
  /** ISO date (YYYY-MM-DD) as stated in the source. */
  date: string;
  /** HH:MM 24h when a time was stated, else null. */
  time: string | null;
  fileId: string;
  fileName: string;
  locator: string;
  quote: string;
};

/**
 * Upload limits. CHUNK_BYTES must stay divisible by 3 so each chunk's
 * standalone base64 length is a multiple of 4 — chunks are concatenated
 * server-side before a single decode (see chunk.ts).
 */
export const CHUNK_BYTES = 1_572_864; // 1.5 MiB, divisible by 3
export const MAX_FILE_BYTES = 200 * 1024 * 1024; // 200 MB per file
export const MAX_SET_BYTES = 1024 * 1024 * 1024; // 1 GB per discovery set
export const MAX_CHUNK_BASE64_CHARS = Math.ceil(CHUNK_BYTES / 3) * 4 + 64;

/** Extensions the upload input accepts. */
export const ACCEPTED_EXTENSIONS = [
  ".pdf",
  ".docx",
  ".txt",
  ".csv",
  ".eml",
  ".md",
  ".html",
  ".json",
  ".xml",
  ".mp3",
  ".wav",
  ".m4a",
  ".mp4",
  ".mov",
  ".zip",
] as const;

export const ACCEPT_ATTR = ACCEPTED_EXTENSIONS.join(",");

export function kindForFile(name: string, mimeType: string): DiscoveryKind | null {
  const lower = name.toLowerCase();
  const mime = mimeType.toLowerCase();
  if (
    lower.endsWith(".pdf") ||
    lower.endsWith(".docx") ||
    lower.endsWith(".txt") ||
    lower.endsWith(".csv") || lower.endsWith(".eml") || lower.endsWith(".md") ||
    lower.endsWith(".html") || lower.endsWith(".json") || lower.endsWith(".xml") ||
    // A .zip is a document container: ingest expands it entry by entry
    // (see ingest.server.ts) instead of extracting text from the archive.
    lower.endsWith(".zip") ||
    mime === "application/zip" ||
    mime === "application/x-zip-compressed" ||
    mime === "application/pdf" ||
    mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mime === "text/plain" || mime === "text/csv" || mime === "message/rfc822" || mime === "text/markdown" || mime === "text/html" || mime === "application/json" || mime === "application/xml" || mime === "text/xml"
  ) {
    return "document";
  }
  if (
    lower.endsWith(".mp3") ||
    lower.endsWith(".wav") ||
    lower.endsWith(".m4a") ||
    mime.startsWith("audio/")
  ) {
    return "audio";
  }
  if (lower.endsWith(".mp4") || lower.endsWith(".mov") || mime.startsWith("video/")) {
    return "video";
  }
  return null;
}

/** "12:34" for a seconds offset, for audio/video locators. */
export function formatTimestamp(seconds: number | null): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) return "—";
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
