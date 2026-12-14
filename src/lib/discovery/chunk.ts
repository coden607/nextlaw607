/**
 * Chunked-upload helpers (pure, dependency-free).
 *
 * The client slices each file into CHUNK_BYTES slices and base64-encodes each
 * slice on its own. Because CHUNK_BYTES is divisible by 3, every chunk's
 * base64 is a whole number of 4-character quanta, so the server can
 * concatenate the chunk strings in order and decode once. The final slice
 * may be shorter — still valid standalone base64.
 */
import { CHUNK_BYTES, MAX_CHUNK_BASE64_CHARS } from "./types.ts";

/** Number of chunks a file of this size needs. */
export function chunkCountForSize(sizeBytes: number): number {
  if (sizeBytes <= 0) return 0;
  return Math.ceil(sizeBytes / CHUNK_BYTES);
}

/** Validate a chunk index against the declared total. */
export function isValidChunkIndex(index: number, totalChunks: number): boolean {
  return (
    Number.isInteger(index) &&
    Number.isInteger(totalChunks) &&
    totalChunks > 0 &&
    index >= 0 &&
    index < totalChunks
  );
}

/** Reject an over-long or malformed chunk body before it touches the DB. */
export function isPlausibleChunkBase64(chunk: string): boolean {
  return (
    typeof chunk === "string" &&
    chunk.length > 0 &&
    chunk.length <= MAX_CHUNK_BASE64_CHARS &&
    /^[A-Za-z0-9+/]*={0,2}$/.test(chunk)
  );
}

/**
 * Concatenate chunk strings in index order. Callers must pass chunks sorted
 * by idx ascending; a gap is a caller error and throws.
 */
export function joinChunks(chunks: { idx: number; chunkBase64: string }[]): string {
  const sorted = [...chunks].sort((a, b) => a.idx - b.idx);
  for (let i = 0; i < sorted.length; i += 1) {
    if (sorted[i].idx !== i) {
      throw new Error(`upload is incomplete: missing chunk ${i} of ${sorted.length}`);
    }
  }
  return sorted.map((c) => c.chunkBase64).join("");
}

/** Byte length of a base64 string without decoding it. */
export function base64ByteLength(b64: string): number {
  const padding = b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0;
  return Math.floor((b64.length * 3) / 4) - padding;
}
