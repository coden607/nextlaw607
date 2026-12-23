/**
 * Cloud-drive import + resumable-upload state (server functions).
 *
 * Every function runs behind `authMiddleware` and scopes queries by the
 * verified `context.userId`. Cloud access tokens are used only as the
 * Authorization header on the single download request they were sent for:
 * never stored, never logged, never echoed in errors or results. Downloads
 * only go to URLs built/approved by cloud.ts (official endpoints +
 * per-provider host allowlist), are streamed with a hard per-file cap, and
 * land in ingestBytes — so dedupe, set caps, zip expansion and the
 * originals-never-kept privacy model are identical to direct upload.
 */
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import {
  CLOUD_PROVIDERS,
  cloudDownloadRequest,
  isAllowedCloudUrl,
  providerConfigured,
  type CloudProviderId,
} from "./cloud";
import { ingestBytes } from "./ingest.server";
import { MAX_FILE_BYTES } from "./types";

const MAX_IMPORT_ITEMS = 100;

/**
 * Server env for provider-config checks. Client ids are VITE_-prefixed for
 * the browser pickers, but a deployment may set the bare name for the
 * server instead — accept either (VITE_ wins when both are set).
 */
function cloudEnv(): Record<string, string | undefined> {
  const env: Record<string, string | undefined> = { ...process.env };
  for (const provider of CLOUD_PROVIDERS) {
    for (const name of provider.clientEnvVars) {
      if (!env[name]?.trim() && name.startsWith("VITE_")) {
        env[name] = process.env[name.slice("VITE_".length)];
      }
    }
  }
  return env;
}

export const getCloudImportStatus = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const env = cloudEnv();
    return {
      providers: CLOUD_PROVIDERS.map((provider) => ({
        id: provider.id,
        label: provider.label,
        configured: providerConfigured(provider.id, env),
        setupSteps: provider.setupSteps,
        scopeNote: provider.scopeNote,
      })),
    };
  });

type CloudImportItem = {
  id?: string;
  name: string;
  mimeType?: string;
  sizeBytes?: number;
  downloadUrl?: string;
  docClass?: string;
};

export type CloudImportItemResult = {
  name: string;
  status: "ready" | "duplicate" | "failed" | "transcription_unavailable";
  fileId?: string;
  /** Zip expansion counts, when the imported item was an archive. */
  imported?: number;
  skipped?: number;
  duplicates?: number;
  error?: string;
};

/** Error text safe to return: never carries a URL (signed links) or token. */
function safeError(err: unknown, fallback: string): string {
  const message = err instanceof Error ? err.message : fallback;
  return message.replace(/https?:\/\/\S+/g, "[download URL]").slice(0, 500);
}

/** Stream a response body into memory, aborting past the per-file cap. */
async function readBodyCapped(response: Response, name: string): Promise<Buffer> {
  const declared = Number(response.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > MAX_FILE_BYTES) {
    throw new Error(`${name} is too large. Per-file limit is ${MAX_FILE_BYTES / 1024 / 1024} MB.`);
  }
  if (!response.body) {
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > MAX_FILE_BYTES) {
      throw new Error(
        `${name} is too large. Per-file limit is ${MAX_FILE_BYTES / 1024 / 1024} MB.`,
      );
    }
    return bytes;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > MAX_FILE_BYTES) {
      await reader.cancel().catch(() => undefined);
      throw new Error(
        `${name} is too large. Per-file limit is ${MAX_FILE_BYTES / 1024 / 1024} MB.`,
      );
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks, total);
}

export const importCloudFiles = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (input: {
      setId: string;
      provider: CloudProviderId;
      accessToken?: string;
      items: CloudImportItem[];
    }) => input,
  )
  .handler(async ({ context, data }): Promise<{ results: CloudImportItemResult[] }> => {
    const provider = CLOUD_PROVIDERS.find((p) => p.id === data.provider);
    if (!provider) throw new Error(`Unknown cloud provider: ${String(data.provider)}.`);
    if (!Array.isArray(data.items) || data.items.length === 0) {
      throw new Error("Pick at least one file to import.");
    }
    if (data.items.length > MAX_IMPORT_ITEMS) {
      throw new Error(`Import at most ${MAX_IMPORT_ITEMS} files at a time.`);
    }
    const sql = await getSql();
    const sets = await sql<{ id: string }>`select id from discovery_sets
      where id = ${data.setId} and user_id = ${context.userId}`;
    if (sets.length === 0) throw new Error("Discovery set not found.");

    const results: CloudImportItemResult[] = [];
    for (const item of data.items) {
      const name = (item.name ?? "").slice(0, 500) || "unnamed";
      try {
        if (
          item.sizeBytes != null &&
          Number.isFinite(item.sizeBytes) &&
          item.sizeBytes > MAX_FILE_BYTES
        ) {
          throw new Error(
            `File is too large. Per-file limit is ${MAX_FILE_BYTES / 1024 / 1024} MB.`,
          );
        }
        const request = cloudDownloadRequest(
          provider.id,
          { id: item.id, downloadUrl: item.downloadUrl },
          data.accessToken,
        );
        // Belt-and-braces SSRF guard on the exact URL we are about to fetch.
        if (!isAllowedCloudUrl(provider.id, request.url)) {
          throw new Error(`Refusing to download ${name} from a non-${provider.label} URL.`);
        }
        const response = await fetch(request.url, { headers: request.headers });
        if (!response.ok) {
          throw new Error(
            `${provider.label} download failed for ${name} (HTTP ${response.status}). ` +
              "The link or sign-in may have expired — pick the file again.",
          );
        }
        const bytes = await readBodyCapped(response, name);
        const result = await ingestBytes({
          userId: context.userId,
          setId: data.setId,
          name,
          mimeType: item.mimeType ?? response.headers.get("content-type") ?? "",
          docClass: item.docClass,
          bytes,
          source: provider.id,
        });
        if ("imported" in result) {
          results.push({
            name,
            status: "ready",
            imported: result.imported,
            skipped: result.skipped,
            duplicates: result.duplicates,
            ...(result.failed > 0
              ? {
                  error: `${result.failed} entr${result.failed === 1 ? "y" : "ies"} failed to import.`,
                }
              : {}),
          });
        } else if (result.status === "failed") {
          results.push({ name, status: "failed", fileId: result.fileId, error: result.error });
        } else {
          results.push({ name, status: result.status, fileId: result.fileId });
        }
      } catch (err) {
        results.push({ name, status: "failed", error: safeError(err, "Import failed.") });
      }
    }
    return { results };
  });

/**
 * Which chunks the server already holds for an in-progress upload, so the
 * wizard can resume instead of restarting. Ownership-scoped: another
 * user's file id reads as not found.
 */
export const getUploadResumeState = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { setId: string; fileId: string }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const files = await sql<{ id: string; status: string }>`select id, status
      from discovery_files
      where id = ${data.fileId} and set_id = ${data.setId} and user_id = ${context.userId}`;
    if (files.length === 0) throw new Error("File not found.");
    const chunks = await sql<{ idx: number }>`select idx from discovery_upload_chunks
      where file_id = ${data.fileId} order by idx asc`;
    return {
      fileId: files[0].id,
      status: files[0].status,
      receivedIndexes: chunks.map((c) => Number(c.idx)),
    };
  });
