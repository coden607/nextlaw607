/**
 * Upload-wizard helpers (pure, dependency-free beyond ./types constants).
 *
 * Drives the step-by-step discovery upload flow: pick a source, add files,
 * review the queue, watch processing, then read the report. Everything here
 * is deterministic string/number logic so it runs identically in the browser
 * and in node:test.
 */
import type { DocClass } from "./analysis-types.ts";
import { ACCEPTED_EXTENSIONS, CHUNK_BYTES, MAX_FILE_BYTES, MAX_SET_BYTES } from "./types.ts";

export type { DocClass };

export type WizardStep = "source" | "add" | "review" | "process" | "report";

export type WizardStepInfo = {
  id: WizardStep;
  label: string;
  help: string;
};

export const WIZARD_STEPS: readonly WizardStepInfo[] = [
  {
    id: "source",
    label: "Choose source",
    help: "Upload from this device, drop in a ZIP archive, or import from a connected cloud drive.",
  },
  {
    id: "add",
    label: "Add files",
    help: "Add discovery, motions/briefs, court minutes, and grand jury minutes. ZIP archives are unpacked for you.",
  },
  {
    id: "review",
    label: "Review",
    help: "Check each file's type (discovery, motion/brief, minutes, or grand jury minutes) and remove duplicates before uploading.",
  },
  {
    id: "process",
    label: "Upload & process",
    help: "Files upload in chunks and are extracted or transcribed. Keep this tab open until processing finishes.",
  },
  {
    id: "report",
    label: "Report",
    help: "Read the analysis: discrepancies, defense leads, and a timeline, each tied to an exact quote.",
  },
] as const;

/**
 * Guess a file's document class from its name or path.
 *
 * Grand jury signals win over plain minutes ("grand-jury-minutes.pdf" is
 * grand jury minutes, not court minutes). Anything unrecognized is ordinary
 * discovery — the user can always correct it in the review step.
 */
export function classifyDocClass(nameOrPath: string): DocClass {
  // Normalize separators so "Grand_Jury-Minutes", "grand jury/minutes" and
  // "grandjury minutes" all read the same way.
  const normalized = ` ${nameOrPath
    .toLowerCase()
    .replace(/grand[\s_-]*jury/g, "grand jury")
    .replace(/[^a-z0-9.]+/g, " ")} `;

  if (
    normalized.includes(" grand jury ") ||
    /\bgj (minutes|transcript|testimony)\b/.test(normalized)
  ) {
    return "grand_jury_minutes";
  }
  if (/\b(motion|omnibus|brief|affirmation|memorandum of law|notice of motion)\b/.test(normalized)) {
    return "motion";
  }
  if (
    /\bminutes\b/.test(normalized) ||
    /\b(court|hearing|trial|plea|sentencing|suppression|arraignment) transcript\b/.test(
      normalized,
    ) ||
    /\bstenograph(er|ic)\b/.test(normalized)
  ) {
    return "minutes";
  }
  return "discovery";
}

/** True for archive files the wizard can unpack (or at least recognize). */
export function isArchiveFile(name: string): boolean {
  const lower = name.trim().toLowerCase();
  return /\.(zip|tar|tgz|tar\.gz|gz|rar|7z)$/.test(lower);
}

export type WizardQueueItem = {
  uploadedChunks: number;
  totalChunks: number;
  status: string;
};

const DONE_STATUSES = new Set(["done", "ready", "complete", "completed", "success"]);
const FAILED_STATUSES = new Set(["failed", "error", "transcription_unavailable"]);
const ACTIVE_STATUSES = new Set([
  "queued",
  "pending",
  "waiting",
  "uploading",
  "processing",
  "extracting",
  "transcribing",
]);

function normalizeStatus(status: string): string {
  return status.trim().toLowerCase();
}

export type OverallProgress = {
  /** 0–100, chunk-weighted across the whole queue. */
  percent: number;
  done: number;
  failed: number;
  total: number;
};

/**
 * Chunk-weighted progress for the whole queue. Terminal items (done or
 * failed) count as fully settled so the bar reaches 100% when nothing is
 * left in flight, even if a failed file never uploaded every chunk.
 */
export function overallProgress(items: readonly WizardQueueItem[]): OverallProgress {
  let done = 0;
  let failed = 0;
  let uploaded = 0;
  let totalChunks = 0;

  for (const item of items) {
    const status = normalizeStatus(item.status);
    const isDone = DONE_STATUSES.has(status);
    const isFailed = FAILED_STATUSES.has(status);
    if (isDone) done += 1;
    if (isFailed) failed += 1;

    const chunks = Math.max(0, Math.floor(item.totalChunks) || 0);
    totalChunks += chunks;
    if (isDone || isFailed) {
      uploaded += chunks;
    } else {
      uploaded += Math.min(chunks, Math.max(0, Math.floor(item.uploadedChunks) || 0));
    }
  }

  let percent: number;
  if (items.length === 0) {
    percent = 0;
  } else if (totalChunks > 0) {
    percent = Math.round((uploaded / totalChunks) * 100);
  } else {
    // No chunk counts (e.g. zero-byte or cloud items): fall back to items.
    percent = Math.round(((done + failed) / items.length) * 100);
  }

  return { percent: Math.min(100, Math.max(0, percent)), done, failed, total: items.length };
}

/**
 * Identity key for duplicate detection. A content hash, when available, is
 * authoritative — the same bytes under two names are still one file.
 * Without a hash, fall back to normalized basename + size.
 */
export function dedupeKey(name: string, sizeBytes: number, hash?: string | null): string {
  const cleanHash = hash?.trim().toLowerCase();
  if (cleanHash) return `hash:${cleanHash}`;
  const base = name.split(/[\\/]/).pop() ?? name;
  const normalizedName = base.trim().toLowerCase().replace(/\s+/g, " ");
  const size = Math.max(0, Math.floor(sizeBytes) || 0);
  return `name:${normalizedName}:${size}`;
}

/**
 * True when analysis should kick off automatically: at least one file
 * finished successfully and nothing is still queued, uploading, or
 * processing. Failed files do not block analysis of the rest.
 * Accepts bare statuses or queue items.
 */
export function shouldAutoAnalyze(queue: readonly (string | { status: string })[]): boolean {
  let anyDone = false;
  for (const entry of queue) {
    const status = normalizeStatus(typeof entry === "string" ? entry : entry.status);
    if (ACTIVE_STATUSES.has(status)) return false;
    if (DONE_STATUSES.has(status)) anyDone = true;
  }
  return anyDone;
}

/** "0 B", "512 B", "1.5 KB", "200 MB", "1 GB" (1024-based). */
export function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(units.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
  const value = n / 1024 ** exponent;
  const rounded = exponent === 0 ? Math.round(value) : Math.round(value * 10) / 10;
  return `${rounded} ${units[exponent]}`;
}

/** Human-readable upload limits, derived from the constants in ./types. */
export const UPLOAD_LIMITS = {
  maxFileBytes: MAX_FILE_BYTES,
  maxSetBytes: MAX_SET_BYTES,
  chunkBytes: CHUNK_BYTES,
  acceptedExtensions: ACCEPTED_EXTENSIONS,
  maxFileLabel: formatBytes(MAX_FILE_BYTES),
  maxSetLabel: formatBytes(MAX_SET_BYTES),
  summary: [
    `Up to ${formatBytes(MAX_FILE_BYTES)} per file`,
    `Up to ${formatBytes(MAX_SET_BYTES)} per discovery set`,
    `Accepted types: ${ACCEPTED_EXTENSIONS.join(", ")} (ZIP archives are unpacked)`,
    `Files upload in ${formatBytes(CHUNK_BYTES)} chunks, so a dropped connection only re-sends one chunk`,
  ],
} as const;
