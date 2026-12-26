/**
 * Discovery server functions (PR1: upload + ingest + storage + privacy).
 *
 * Every function runs behind `authMiddleware` and scopes every query by the
 * verified `context.userId` — never a client-sent id. Discovery material is
 * sensitive case material; there is no unauthenticated or shared-dev-user
 * path to it beyond what the repo's own auth middleware already defines
 * (dev user in preview, fail-closed once DATABASE_URL is set with auth off).
 *
 * Storage model: original file bytes are never persisted after ingest.
 * Chunked-upload bytes live briefly in discovery_upload_chunks and are
 * deleted by finalizeDiscoveryFile on success (or after 24h by best-effort
 * cleanup in listDiscoverySets). Only extracted text / transcripts +
 * metadata persist, in the app's own database (Neon when DATABASE_URL is
 * set, otherwise the embedded PGLite preview DB).
 */
import { createServerFn } from "@tanstack/react-start";
import { randomUUID } from "node:crypto";
import { archiveOriginal, deleteOriginal, presignOriginalGet } from "./originals.server";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import {
  base64ByteLength,
  chunkCountForSize,
  isPlausibleChunkBase64,
  isValidChunkIndex,
  joinChunks,
} from "./chunk";
import { extractDocumentText } from "./extract.server";
import { ingestBytes, isDiscoverySource, sha256Hex } from "./ingest.server";
import { transcribeWithGrok } from "./stt.server";
import {
  MAX_FILE_BYTES,
  MAX_SET_BYTES,
  kindForFile,
  type DiscoveryFileRow,
  type DiscoveryFileText,
  type DiscoverySetSummary,
} from "./types";

type SetRow = {
  id: string;
  matter_id: string | null;
  title: string;
  created_at: string;
};

type FileRow = {
  id: string;
  original_storage_status?: string;
  set_id: string;
  name: string;
  mime_type: string;
  kind: string;
  doc_class?: string;
  size_bytes: number;
  status: string;
  error: string | null;
  created_at: string;
};

function toFileRow(row: FileRow): DiscoveryFileRow {
  return {
    id: row.id,
    setId: row.set_id,
    name: row.name,
    mimeType: row.mime_type,
    kind: row.kind as DiscoveryFileRow["kind"],
    docClass: (row.doc_class ?? "discovery") as DiscoveryFileRow["docClass"],
    sizeBytes: Number(row.size_bytes),
    status: row.status as DiscoveryFileRow["status"],
    error: row.error,
    createdAt: row.created_at,
    originalStorageStatus: (row.original_storage_status ?? "not_configured") as DiscoveryFileRow["originalStorageStatus"],
  };
}

async function requireOwnedSet(userId: string, setId: string): Promise<SetRow> {
  const sql = await getSql();
  const rows = await sql<SetRow>`select id, matter_id, title, created_at
    from discovery_sets where id = ${setId} and user_id = ${userId}`;
  if (rows.length === 0) {
    throw new Error("Discovery set not found.");
  }
  return rows[0];
}

export const createDiscoverySet = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { title: string; matterId?: string | null }) => input)
  .handler(async ({ context, data }) => {
    const title = (data.title ?? "").trim().slice(0, 200);
    if (!title) throw new Error("Give the discovery set a name.");
    const sql = await getSql();
    const id = `dsc_${randomUUID()}`;
    await sql`insert into discovery_sets (id, user_id, matter_id, title)
      values (${id}, ${context.userId}, ${data.matterId ?? null}, ${title})`;
    return { id, title };
  });

export const listDiscoverySets = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<DiscoverySetSummary[]> => {
    const sql = await getSql();
    // Best-effort purge of abandoned uploads (chunks older than 24h whose
    // file never finished uploading). Never throws the list call.
    try {
      await sql`delete from discovery_upload_chunks
        where created_at < now() - interval '24 hours'`;
    } catch {
      // Stale-chunk cleanup is housekeeping, not the request.
    }
    const rows = await sql<
      SetRow & { file_count: number; ready_count: number; failed_count: number }
    >`
      select s.id, s.matter_id, s.title, s.created_at,
        count(f.id)::int as file_count,
        count(f.id) filter (where f.status = 'ready')::int as ready_count,
        count(f.id) filter (where f.status = 'failed' or f.status = 'transcription_unavailable')::int as failed_count
      from discovery_sets s
      left join discovery_files f on f.set_id = s.id
      where s.user_id = ${context.userId}
      group by s.id, s.matter_id, s.title, s.created_at
      order by s.created_at desc`;
    return rows.map((r) => ({
      id: r.id,
      matterId: r.matter_id,
      title: r.title,
      createdAt: r.created_at,
      fileCount: Number(r.file_count),
      readyCount: Number(r.ready_count),
      failedCount: Number(r.failed_count),
    }));
  });

export const getDiscoverySet = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { setId: string }) => input)
  .handler(async ({ context, data }) => {
    const set = await requireOwnedSet(context.userId, data.setId);
    const sql = await getSql();
    const files = await sql<FileRow>`select id, set_id, name, mime_type, kind, doc_class,
        size_bytes, status, error, created_at, original_storage_status
      from discovery_files
      where set_id = ${set.id} and user_id = ${context.userId}
      order by created_at asc`;
    const texts = await sql<{
      file_id: string;
      content: string;
      segments: DiscoveryFileText["segments"];
      source: DiscoveryFileText["source"];
    }>`select t.file_id, t.content, t.segments, t.source
      from discovery_file_texts t
      join discovery_files f on f.id = t.file_id
      where f.set_id = ${set.id} and t.user_id = ${context.userId}`;
    const textByFile = new Map<string, DiscoveryFileText>(
      texts.map(
        (t) =>
          [
            t.file_id,
            {
              fileId: t.file_id,
              content: t.content,
              segments: Array.isArray(t.segments) ? t.segments : [],
              source: t.source,
            },
          ] as [string, DiscoveryFileText],
      ),
    );
    return {
      set: {
        id: set.id,
        matterId: set.matter_id,
        title: set.title,
        createdAt: set.created_at,
      },
      files: files.map(toFileRow),
      texts: Object.fromEntries(textByFile),
    };
  });

export const uploadDiscoveryChunk = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (input: {
      setId: string;
      fileId: string;
      name: string;
      mimeType: string;
      docClass?: string;
      sizeBytes: number;
      index: number;
      totalChunks: number;
      chunkBase64: string;
      /** SHA-256 hex of the whole file, when the client computed one. */
      contentHash?: string;
      /** Import source; defaults to 'upload'. */
      source?: string;
    }) => input,
  )
  .handler(async ({ context, data }) => {
    const set = await requireOwnedSet(context.userId, data.setId);
    if (
      !Number.isInteger(data.sizeBytes) ||
      data.sizeBytes <= 0 ||
      data.sizeBytes > MAX_FILE_BYTES
    ) {
      throw new Error(`File is too large. Per-file limit is ${MAX_FILE_BYTES / 1024 / 1024} MB.`);
    }
    if (data.totalChunks !== chunkCountForSize(data.sizeBytes)) {
      throw new Error("Chunk count does not match the declared file size.");
    }
    if (!isValidChunkIndex(data.index, data.totalChunks)) {
      throw new Error("Invalid chunk index.");
    }
    if (!isPlausibleChunkBase64(data.chunkBase64)) {
      throw new Error("Invalid chunk body.");
    }
    const kind = kindForFile(data.name, data.mimeType);
    if (!kind) {
      throw new Error(
        `Unsupported file type: ${data.name}. Accepted: PDF, DOCX, TXT, MP3, WAV, M4A, MP4, MOV, ZIP.`,
      );
    }
    const sql = await getSql();
    // Enforce the per-set total cap.
    const totals = await sql<{ total: number }>`select coalesce(sum(size_bytes), 0)::bigint as total
      from discovery_files where set_id = ${set.id} and user_id = ${context.userId}`;
    const existing = await sql<{ id: string; size_bytes: number }>`select id, size_bytes
      from discovery_files where id = ${data.fileId} and user_id = ${context.userId}`;
    // Dedupe on chunk 0: identical bytes already ready in this set means
    // the client can skip the whole upload. A malformed hash is ignored
    // (upload proceeds, finalize computes the real hash) rather than
    // failing an otherwise valid upload.
    const contentHash =
      data.contentHash && /^[a-f0-9]{64}$/i.test(data.contentHash)
        ? data.contentHash.toLowerCase()
        : null;
    const source = isDiscoverySource(data.source) ? data.source : "upload";
    if (existing.length === 0 && data.index === 0 && contentHash) {
      const duplicate = await sql<{ id: string }>`select id from discovery_files
        where set_id = ${set.id} and user_id = ${context.userId}
          and content_hash = ${contentHash} and status = 'ready'
        order by created_at asc limit 1`;
      if (duplicate.length > 0) {
        return {
          duplicate: true as const,
          duplicateOf: duplicate[0].id,
          received: data.totalChunks,
          totalChunks: data.totalChunks,
        };
      }
    }
    const currentTotal = Number(totals[0]?.total ?? 0);
    const alreadyCounted = existing.length > 0 ? Number(existing[0].size_bytes) : 0;
    if (currentTotal - alreadyCounted + data.sizeBytes > MAX_SET_BYTES) {
      throw new Error(`Discovery set limit is ${MAX_SET_BYTES / 1024 / 1024 / 1024} GB total.`);
    }
    if (existing.length === 0) {
      if (data.index !== 0) {
        throw new Error("Upload must start with chunk 0.");
      }
      const docClass = ["discovery", "minutes", "grand_jury_minutes"].includes(data.docClass ?? "")
        ? (data.docClass as string)
        : "discovery";
      await sql`insert into discovery_files
        (id, set_id, user_id, name, mime_type, kind, doc_class, size_bytes, status,
         content_hash, source)
        values (${data.fileId}, ${set.id}, ${context.userId}, ${data.name},
          ${data.mimeType}, ${kind}, ${docClass}, ${data.sizeBytes}, 'uploading',
          ${contentHash}, ${source})`;
    } else if (contentHash) {
      // Resume from a client that now sends the hash: backfill it so later
      // duplicates of this file are recognised.
      await sql`update discovery_files
        set content_hash = coalesce(content_hash, ${contentHash})
        where id = ${data.fileId} and user_id = ${context.userId}`;
    }
    // Idempotent retry: a re-sent chunk is a no-op.
    await sql`insert into discovery_upload_chunks (file_id, idx, chunk_base64)
      values (${data.fileId}, ${data.index}, ${data.chunkBase64})
      on conflict (file_id, idx) do nothing`;
    return { received: data.index + 1, totalChunks: data.totalChunks };
  });

export const finalizeDiscoveryFile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { setId: string; fileId: string }) => input)
  .handler(async ({ context, data }) => {
    const set = await requireOwnedSet(context.userId, data.setId);
    const sql = await getSql();
    const rows = await sql<FileRow>`select id, set_id, name, mime_type, kind, doc_class,
        size_bytes, status, error, created_at
      from discovery_files
      where id = ${data.fileId} and set_id = ${set.id} and user_id = ${context.userId}`;
    if (rows.length === 0) throw new Error("File not found.");
    const file = rows[0];
    // Retry-safe: an already-ready file just reports its current state.
    if (file.status === "ready" || file.status === "transcription_unavailable") {
      return { fileId: file.id, status: file.status };
    }
    const chunks = await sql<{ idx: number; chunk_base64: string }>`
      select idx, chunk_base64 from discovery_upload_chunks
      where file_id = ${file.id} order by idx asc`;
    const expected = chunkCountForSize(Number(file.size_bytes));
    if (chunks.length !== expected) {
      throw new Error(
        `Upload is incomplete: received ${chunks.length} of ${expected} chunks. Re-upload the file.`,
      );
    }
    let joined: string;
    try {
      joined = joinChunks(chunks.map((c) => ({ idx: c.idx, chunkBase64: c.chunk_base64 })));
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : "Upload is incomplete.");
    }
    if (base64ByteLength(joined) !== Number(file.size_bytes)) {
      throw new Error("Upload is corrupt: decoded size does not match the file size.");
    }
    const bytes = Buffer.from(joined, "base64");
    const original = await archiveOriginal({ userId: context.userId, setId: set.id, fileId: file.id, bytes, mimeType: file.mime_type });
    await sql`update discovery_files set status = 'processing', content_hash = coalesce(content_hash, ${sha256Hex(bytes)}), original_storage_status = ${original.status}, original_storage_key = ${original.key}, original_sha256 = ${original.sha256}, original_stored_at = case when ${original.status} = 'stored' then now() else null end, updated_at = now() where id = ${file.id}`;
    if (original.status === "stored") {
      await sql`insert into discovery_original_audit (file_id, set_id, user_id, action, content_sha256) values (${file.id}, ${set.id}, ${context.userId}, 'stored', ${original.sha256})`;
    }
    const storeText = async (
      content: string,
      segments: DiscoveryFileText["segments"],
      source: DiscoveryFileText["source"],
    ) => {
      await sql`insert into discovery_file_texts (file_id, user_id, content, segments, source)
        values (${file.id}, ${context.userId}, ${content}, ${JSON.stringify(segments)}::jsonb, ${source})
        on conflict (file_id) do update
          set content = excluded.content, segments = excluded.segments,
            source = excluded.source`;
    };
    const finish = async (status: DiscoveryFileRow["status"], error: string | null) => {
      await sql`update discovery_files set status = ${status}, error = ${error},
          updated_at = now() where id = ${file.id}`;
      return { fileId: file.id, status };
    };
    // Chunks are deleted ONLY after a successful ingest, so a failed
    // finalize (timeout, provider error) can be retried without re-uploading.
    const purgeChunks = async () => {
      await sql`delete from discovery_upload_chunks where file_id = ${file.id}`;
    };

    try {
      if (file.name.toLowerCase().endsWith(".zip")) {
        // Expand the archive: each entry is ingested (source 'zip',
        // deduped/capped individually) and this zip row is marked ready
        // with a plain summary as its text. Chunks are purged either way —
        // a failed expansion is retried by re-uploading, and entries that
        // already landed dedupe on the retry.
        try {
          const result = await ingestBytes({
            userId: context.userId,
            setId: set.id,
            name: file.name,
            mimeType: file.mime_type,
            docClass: file.doc_class,
            bytes,
            source: "zip",
          });
          if (!("imported" in result)) {
            // Same archive already ready in this set (hash matched a
            // different row): nothing new to expand.
            await purgeChunks();
            return await finish("ready", null);
          }
          const summary =
            `ZIP archive expanded: ${result.imported} file(s) imported, ` +
            `${result.duplicates} duplicate(s) skipped, ` +
            `${result.skipped} unsupported entr${result.skipped === 1 ? "y" : "ies"} skipped` +
            (result.failed > 0
              ? `, ${result.failed} entr${result.failed === 1 ? "y" : "ies"} failed`
              : "") +
            ". The archive itself was not kept.";
          await storeText(
            summary,
            [{ start: null, end: null, page: null, text: summary }],
            "extracted",
          );
          await purgeChunks();
          return await finish("ready", null);
        } catch (err) {
          const message = err instanceof Error ? err.message : "ZIP expansion failed.";
          await purgeChunks();
          return await finish("failed", message.slice(0, 500));
        }
      }
      if (file.kind === "document") {
        const extracted = await extractDocumentText(file.name, bytes);
        await storeText(extracted.content, extracted.segments, "extracted");
        await purgeChunks();
        return await finish("ready", null);
      }
      // Audio / video: transcribe the audio track via Grok STT.
      const result = await transcribeWithGrok(bytes, file.name, file.mime_type);
      if (!result.ok && result.reason === "key-missing") {
        // Honest degradation: keep the file, record why, ingest nothing.
        await purgeChunks();
        return await finish("transcription_unavailable", result.detail);
      }
      if (!result.ok) {
        return await finish("failed", result.detail);
      }
      await storeText(result.text, result.segments, "transcribed");
      await purgeChunks();
      return await finish("ready", null);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Ingest failed.";
      return await finish("failed", message.slice(0, 500));
    }
  });

export const deleteDiscoverySet = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { setId: string }) => input)
  .handler(async ({ context, data }) => {
    const set = await requireOwnedSet(context.userId, data.setId);
    const sql = await getSql();
    const originals = await sql<{ original_storage_key: string | null }>`select original_storage_key from discovery_files where set_id = ${set.id} and user_id = ${context.userId} and original_storage_key is not null`;
    for (const item of originals) if (item.original_storage_key) await deleteOriginal(item.original_storage_key);
    await sql`delete from discovery_sets where id = ${set.id} and user_id = ${context.userId}`;
    return { deletedSetId: set.id };
  });

/** Short-lived private original download URL after per-user ownership verification. */
export const getDiscoveryOriginalDownloadUrl = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { fileId: string }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<{ id: string; set_id: string; original_storage_key: string | null; original_sha256: string | null; original_storage_status: string }>`select id, set_id, original_storage_key, original_sha256, original_storage_status from discovery_files where id = ${data.fileId} and user_id = ${context.userId} limit 1`;
    const file = rows[0];
    if (!file || file.original_storage_status !== "stored" || !file.original_storage_key) throw new Error("Original file is not retained in private object storage.");
    const url = await presignOriginalGet(file.original_storage_key, 300);
    await sql`insert into discovery_original_audit (file_id, set_id, user_id, action, content_sha256) values (${file.id}, ${file.set_id}, ${context.userId}, 'download_url_issued', ${file.original_sha256})`;
    return { url, expiresInSeconds: 300, sha256: file.original_sha256 };
  });

export const deleteAllDiscoveryData = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ count: number }>`select count(*)::int as count from discovery_sets where user_id = ${context.userId}`;
    const originals = await sql<{ original_storage_key: string | null }>`select f.original_storage_key from discovery_files f join discovery_sets s on s.id = f.set_id where s.user_id = ${context.userId} and f.original_storage_key is not null`;
    for (const item of originals) if (item.original_storage_key) await deleteOriginal(item.original_storage_key);
    await sql`delete from discovery_sets where user_id = ${context.userId}`;
    return { deletedSets: Number(rows[0]?.count ?? 0) };
  });
