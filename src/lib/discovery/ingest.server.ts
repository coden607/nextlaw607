/**
 * Shared discovery ingest (server-only): bytes in, extracted text /
 * transcript stored, originals never persisted.
 *
 * Used by cloud import (cloud-rpc.ts) and by zip expansion from both cloud
 * import and chunked-upload finalize (server.ts). The chunked-upload path
 * for a single non-zip file keeps its own finalize logic; everything that
 * arrives as whole bytes goes through here so dedupe, caps and the honest
 * transcription_unavailable state behave identically for every source.
 *
 * Privacy: every query is scoped by the verified userId the caller passes
 * from authMiddleware context — never a client-sent id. File bytes live
 * only in memory for the duration of the call.
 */
import { createHash, randomUUID } from "node:crypto";
import { archiveOriginal } from "./originals.server";
import { inflateRawSync } from "node:zlib";
import { getSql } from "@/lib/db";
import { extractDocumentText } from "./extract.server";
import { transcribeWithGrok } from "./stt.server";
import { MAX_FILE_BYTES, MAX_SET_BYTES, kindForFile } from "./types";
import { ZIP_LIMITS, entryDataOffset, parseZipEntries, validateZipEntries } from "./zip";

export type DiscoverySource = "upload" | "google-drive" | "dropbox" | "onedrive" | "box" | "zip";

export const DISCOVERY_SOURCES: readonly DiscoverySource[] = [
  "upload",
  "google-drive",
  "dropbox",
  "onedrive",
  "box",
  "zip",
];

export function isDiscoverySource(value: unknown): value is DiscoverySource {
  return typeof value === "string" && (DISCOVERY_SOURCES as readonly string[]).includes(value);
}

export type IngestResult =
  | { status: "duplicate"; fileId: string }
  | { status: "ready" | "transcription_unavailable"; fileId: string }
  | { status: "failed"; fileId: string; error: string }
  | {
      status: "ready";
      /** Zip expansion summary (no fileId: the archive itself gets no row
       *  here; upload finalize marks its own zip row ready with this). */
      imported: number;
      skipped: number;
      duplicates: number;
      failed: number;
    };

export type IngestInput = {
  userId: string;
  setId: string;
  name: string;
  mimeType: string;
  docClass?: string;
  bytes: Buffer;
  source: DiscoverySource;
};

/** Nested archives deeper than this are skipped, not expanded (zip-bomb guard). */
const MAX_ZIP_DEPTH = 3;

export function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function normalizeDocClass(docClass: string | undefined): string {
  return ["discovery", "minutes", "grand_jury_minutes"].includes(docClass ?? "")
    ? (docClass as string)
    : "discovery";
}

function isZip(name: string, mimeType: string): boolean {
  const mime = mimeType.toLowerCase();
  return (
    name.toLowerCase().endsWith(".zip") ||
    mime === "application/zip" ||
    mime === "application/x-zip-compressed"
  );
}

async function requireOwnedSet(userId: string, setId: string): Promise<void> {
  const sql = await getSql();
  const rows = await sql<{ id: string }>`select id from discovery_sets
    where id = ${setId} and user_id = ${userId}`;
  if (rows.length === 0) throw new Error("Discovery set not found.");
}

/** Throw if adding `addBytes` would exceed the per-set cap. */
async function enforceSetCap(userId: string, setId: string, addBytes: number): Promise<void> {
  const sql = await getSql();
  const totals = await sql<{ total: number }>`select coalesce(sum(size_bytes), 0)::bigint as total
    from discovery_files where set_id = ${setId} and user_id = ${userId}`;
  if (Number(totals[0]?.total ?? 0) + addBytes > MAX_SET_BYTES) {
    throw new Error(`Discovery set limit is ${MAX_SET_BYTES / 1024 / 1024 / 1024} GB total.`);
  }
}

async function ingestZip(input: IngestInput, depth: number): Promise<IngestResult> {
  const parsed = parseZipEntries(input.bytes);
  // Throws on zip-slip paths, entry/size caps, unsupported methods, etc.
  // Returns the extractable entries (directories / __MACOSX noise removed).
  const entries = validateZipEntries(parsed, ZIP_LIMITS);
  let imported = 0;
  let skipped = parsed.length - entries.length;
  let duplicates = 0;
  let failed = 0;
  for (const entry of entries) {
    const entryName = entry.name.replace(/^\.\//, "");
    // Directory entries and macOS resource-fork noise carry no material.
    if (entryName.endsWith("/") || entryName.startsWith("__MACOSX/")) {
      skipped += 1;
      continue;
    }
    const nestedZip = entryName.toLowerCase().endsWith(".zip");
    if (nestedZip && depth >= MAX_ZIP_DEPTH) {
      skipped += 1;
      continue;
    }
    if (!nestedZip && !kindForFile(entryName, "")) {
      skipped += 1;
      continue;
    }
    if (entry.size > MAX_FILE_BYTES) {
      skipped += 1;
      continue;
    }
    let entryBytes: Buffer;
    try {
      const offset = entryDataOffset(input.bytes, entry);
      const compressed = input.bytes.subarray(offset, offset + entry.compressedSize);
      if (compressed.length !== entry.compressedSize) {
        throw new Error("archive is truncated");
      }
      if (entry.method === 0) {
        entryBytes = Buffer.from(compressed);
      } else if (entry.method === 8) {
        // maxOutputLength caps a lying header / zip bomb at the declared size.
        entryBytes = inflateRawSync(compressed, {
          maxOutputLength: Math.max(entry.size, 1),
        });
      } else {
        // validateZipEntries should already have rejected this.
        skipped += 1;
        continue;
      }
      if (entry.size > 0 && entryBytes.length !== entry.size) {
        throw new Error("archive entry size does not match its header");
      }
    } catch {
      failed += 1;
      continue;
    }
    try {
      const result = await ingestBytesInternal(
        {
          userId: input.userId,
          setId: input.setId,
          name: entryName.slice(0, 500),
          mimeType: nestedZip ? "application/zip" : "",
          docClass: input.docClass,
          bytes: entryBytes,
          source: "zip",
        },
        depth + 1,
      );
      if (result.status === "duplicate") duplicates += 1;
      else if (result.status === "failed") failed += 1;
      else if ("imported" in result) {
        imported += result.imported;
        skipped += result.skipped;
        duplicates += result.duplicates;
        failed += result.failed;
      } else imported += 1;
    } catch {
      // Per-entry failure (e.g. set cap reached mid-archive) must not lose
      // the entries already imported; count it and keep going. The cap
      // check will fail fast for the remaining entries too.
      failed += 1;
    }
  }
  return { status: "ready", imported, skipped, duplicates, failed };
}

async function ingestBytesInternal(input: IngestInput, depth: number): Promise<IngestResult> {
  const { userId, setId, bytes } = input;
  const name = input.name.slice(0, 500) || "unnamed";
  const mimeType = (input.mimeType ?? "").slice(0, 200);
  if (bytes.length === 0) throw new Error(`File is empty: ${name}.`);
  if (bytes.length > MAX_FILE_BYTES) {
    throw new Error(`File is too large. Per-file limit is ${MAX_FILE_BYTES / 1024 / 1024} MB.`);
  }
  await requireOwnedSet(userId, setId);

  const contentHash = sha256Hex(bytes);
  const sql = await getSql();
  // Dedupe: identical bytes already ingested (ready) into this set.
  const existing = await sql<{ id: string }>`select id from discovery_files
    where set_id = ${setId} and user_id = ${userId}
      and content_hash = ${contentHash} and status = 'ready'
    order by created_at asc limit 1`;
  if (existing.length > 0) {
    return { status: "duplicate", fileId: existing[0].id };
  }

  if (isZip(name, mimeType)) {
    // The archive itself gets no row here (upload finalize owns its zip
    // row); each entry is ingested with source 'zip' and deduped/capped
    // individually. Re-importing the same archive therefore reports its
    // entries as duplicates instead of storing them twice.
    return ingestZip({ ...input, name, mimeType }, depth);
  }

  const kind = kindForFile(name, mimeType);
  if (!kind) {
    throw new Error(
      `Unsupported file type: ${name}. Accepted: PDF, DOCX, TXT, MP3, WAV, M4A, MP4, MOV, ZIP.`,
    );
  }
  await enforceSetCap(userId, setId, bytes.length);

  const fileId = `dscf_${randomUUID()}`;
  const original = await archiveOriginal({ userId, setId, fileId, bytes, mimeType });
  await sql`insert into discovery_files
    (id, set_id, user_id, name, mime_type, kind, doc_class, size_bytes, status,
     content_hash, source)
    values (${fileId}, ${setId}, ${userId}, ${name}, ${mimeType}, ${kind},
      ${normalizeDocClass(input.docClass)}, ${bytes.length}, 'processing',
      ${contentHash}, ${input.source})`;
  await sql`update discovery_files set original_storage_status = ${original.status}, original_storage_key = ${original.key}, original_sha256 = ${original.sha256}, original_stored_at = case when ${original.status} = 'stored' then now() else null end where id = ${fileId} and user_id = ${userId}`;
  if (original.status === 'stored') await sql`insert into discovery_original_audit (file_id, set_id, user_id, action, content_sha256) values (${fileId}, ${setId}, ${userId}, 'stored', ${original.sha256})`;

  const finish = async (
    status: "ready" | "failed" | "transcription_unavailable",
    error: string | null,
  ): Promise<IngestResult> => {
    await sql`update discovery_files set status = ${status}, error = ${error},
        updated_at = now() where id = ${fileId} and user_id = ${userId}`;
    return status === "failed"
      ? { status, fileId, error: error ?? "Ingest failed." }
      : { status, fileId };
  };
  const storeText = async (
    content: string,
    segments: { start: number | null; end: number | null; page: number | null; text: string }[],
    source: "extracted" | "transcribed",
  ) => {
    await sql`insert into discovery_file_texts (file_id, user_id, content, segments, source)
      values (${fileId}, ${userId}, ${content}, ${JSON.stringify(segments)}::jsonb, ${source})
      on conflict (file_id) do update
        set content = excluded.content, segments = excluded.segments,
          source = excluded.source`;
  };

  try {
    if (kind === "document") {
      const extracted = await extractDocumentText(name, bytes);
      await storeText(extracted.content, extracted.segments, "extracted");
      return await finish("ready", null);
    }
    const result = await transcribeWithGrok(bytes, name, mimeType);
    if (!result.ok && result.reason === "key-missing") {
      // Honest degradation: keep the file row, record why, ingest nothing.
      return await finish("transcription_unavailable", result.detail);
    }
    if (!result.ok) {
      return await finish("failed", result.detail.slice(0, 500));
    }
    await storeText(result.text, result.segments, "transcribed");
    return await finish("ready", null);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Ingest failed.";
    return await finish("failed", message.slice(0, 500));
  }
}

/**
 * Ingest whole file bytes into a discovery set: hash, dedupe against ready
 * files in the set, enforce caps, expand .zip archives entry by entry, and
 * store only extracted text / transcript. Throws for caller-level problems
 * (set not owned, empty/oversize/unsupported file, set cap, invalid zip);
 * per-file extraction/transcription failures return status 'failed' with
 * the file row kept, matching finalizeDiscoveryFile.
 */
export async function ingestBytes(input: IngestInput): Promise<IngestResult> {
  return ingestBytesInternal(input, 0);
}
