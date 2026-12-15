import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, FileSearch, FileText, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Disclaimer } from "@/components/disclaimer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import {
  createDiscoverySet,
  deleteAllDiscoveryData,
  deleteDiscoverySet,
  finalizeDiscoveryFile,
  getDiscoverySet,
  listDiscoverySets,
  uploadDiscoveryChunk,
} from "@/lib/discovery/server";
import {
  ACCEPT_ATTR,
  CHUNK_BYTES,
  MAX_FILE_BYTES,
  MAX_SET_BYTES,
  formatTimestamp,
  kindForFile,
  type DiscoveryFileRow,
  type DiscoveryFileText,
  type DiscoverySetSummary,
} from "@/lib/discovery/types";
import { chunkCountForSize } from "@/lib/discovery/chunk";
import { analyzeDiscoveryChunk, completeDiscoveryAudit, startDiscoveryAudit } from "@/lib/discovery/analysis";
import type { AuditReport } from "@/lib/discovery/audit";
import { useCounsel } from "@/lib/store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/discovery")({ component: Discovery });

type QueueItem = {
  id: string;
  name: string;
  sizeBytes: number;
  uploadedChunks: number;
  totalChunks: number;
  status: "queued" | "uploading" | "processing" | "done" | "error";
  error?: string;
};

type SetDetail = {
  set: { id: string; matterId: string | null; title: string; createdAt: string };
  files: DiscoveryFileRow[];
  texts: Record<string, DiscoveryFileText>;
};

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(binary);
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function statusTone(status: DiscoveryFileRow["status"]) {
  switch (status) {
    case "ready":
      return "ok" as const;
    case "failed":
      return "danger" as const;
    case "transcription_unavailable":
      return "warn" as const;
    default:
      return "accent" as const;
  }
}

function statusLabel(status: DiscoveryFileRow["status"]) {
  switch (status) {
    case "uploading":
      return "Uploading";
    case "processing":
      return "Processing";
    case "ready":
      return "Ready";
    case "failed":
      return "Failed";
    case "transcription_unavailable":
      return "Transcript unavailable";
  }
}

function Discovery() {
  const matters = useCounsel((s) => s.matters);
  const holoMode = useCounsel((s) => s.holoMode);
  const [sets, setSets] = useState<DiscoverySetSummary[]>([]);
  const [activeSetId, setActiveSetId] = useState<string | null>(null);
  const [detail, setDetail] = useState<SetDetail | null>(null);
  const [title, setTitle] = useState("");
  const [matterId, setMatterId] = useState("");
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditReport | null>(null);
  const [auditBusy, setAuditBusy] = useState(false);
  const [auditProgress, setAuditProgress] = useState({ done: 0, total: 0 });
  const [auditError, setAuditError] = useState<string | null>(null);
  const [providerConsent, setProviderConsent] = useState(false);
  const [openFileId, setOpenFileId] = useState<string | null>(null);
  const [confirmDeleteSet, setConfirmDeleteSet] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  async function refreshSets(selectId?: string) {
    const list = await listDiscoverySets();
    setSets(list);
    const id = selectId ?? activeSetId;
    if (id) {
      const d = await getDiscoverySet({ data: { setId: id } });
      setDetail(d);
    }
  }

  useEffect(() => {
    folderInputRef.current?.setAttribute("webkitdirectory", "");
    folderInputRef.current?.setAttribute("directory", "");
    refreshSets().catch((e) =>
      setError(e instanceof Error ? e.message : "Could not load discovery sets."),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createSet() {
    const name = title.trim();
    if (!name) {
      setError("Give the discovery set a name first.");
      return;
    }
    setError(null);
    try {
      const created = await createDiscoverySet({
        data: { title: name, matterId: matterId || null },
      });
      setTitle("");
      setActiveSetId(created.id);
      setDetail({
        set: {
          id: created.id,
          matterId: matterId || null,
          title: created.title,
          createdAt: new Date().toISOString(),
        },
        files: [],
        texts: {},
      });
      await refreshSets(created.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create the set.");
    }
  }

  async function ensureActiveSet(): Promise<string> {
    if (activeSetId) return activeSetId;
    const created = await createDiscoverySet({
      data: {
        title: `Discovery — ${new Date().toLocaleDateString()}`,
        matterId: matterId || null,
      },
    });
    setActiveSetId(created.id);
    await refreshSets(created.id);
    return created.id;
  }

  async function uploadFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setNotice(null);
    setAudit(null);
    const files = [...fileList];
    const rejected = files.filter((f) => !kindForFile(f.name, f.type) || f.size > MAX_FILE_BYTES);
    if (rejected.length > 0) {
      setError(
        `Skipped ${rejected.length} file(s): only PDF, DOCX, TXT, MP3, WAV, M4A, MP4, MOV up to ${MAX_FILE_BYTES / 1024 / 1024} MB each.`,
      );
    }
    const accepted = files.filter((f) => kindForFile(f.name, f.type) && f.size <= MAX_FILE_BYTES);
    if (accepted.length === 0) return;
    if (accepted.some((file) => kindForFile(file.name, file.type) !== "document") && !providerConsent) {
      setError("Before uploading audio/video, confirm that you are authorized to send the media to the configured xAI transcription service.");
      return;
    }
    const existingBytes = activeSetId && detail?.set.id === activeSetId
      ? detail.files.reduce((sum, file) => sum + file.sizeBytes, 0)
      : 0;
    const requestedBytes = accepted.reduce((sum, file) => sum + file.size, 0);
    if (existingBytes + requestedBytes > MAX_SET_BYTES) {
      setError(`This discovery set is limited to ${MAX_SET_BYTES / 1024 / 1024 / 1024} GB. Split the folder into smaller batches or create another set before uploading.`);
      return;
    }
    setBusy(true);
    let setId: string;
    try {
      setId = await ensureActiveSet();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create a discovery set.");
      setBusy(false);
      return;
    }
    for (const file of accepted) {
      const fileName = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
      const fileId = crypto.randomUUID();
      const totalChunks = chunkCountForSize(file.size);
      const item: QueueItem = {
        id: fileId,
        name: fileName,
        sizeBytes: file.size,
        uploadedChunks: 0,
        totalChunks,
        status: "queued",
      };
      setQueue((q) => [...q, item]);
      try {
        for (let index = 0; index < totalChunks; index += 1) {
          const slice = file.slice(index * CHUNK_BYTES, (index + 1) * CHUNK_BYTES);
          const buf = await slice.arrayBuffer();
          await uploadDiscoveryChunk({
            data: {
              setId,
              fileId,
              name: fileName,
              mimeType: file.type,
              sizeBytes: file.size,
              index,
              totalChunks,
              chunkBase64: arrayBufferToBase64(buf),
            },
          });
          setQueue((q) =>
            q.map((it) =>
              it.id === fileId ? { ...it, status: "uploading", uploadedChunks: index + 1 } : it,
            ),
          );
        }
        setQueue((q) => q.map((it) => (it.id === fileId ? { ...it, status: "processing" } : it)));
        const done = await finalizeDiscoveryFile({ data: { setId, fileId, allowExternalAI: providerConsent } });
        setQueue((q) =>
          q.map((it) =>
            it.id === fileId
              ? {
                  ...it,
                  status: done.status === "ready" ? "done" : "error",
                  error:
                    done.status === "transcription_unavailable"
                      ? "Transcription unavailable — the xAI key is not configured. The file was kept; no transcript was invented."
                      : done.status === "failed"
                        ? "Ingest failed — see the file list for detail."
                        : undefined,
                }
              : it,
          ),
        );
      } catch (e) {
        setQueue((q) =>
          q.map((it) =>
            it.id === fileId
              ? {
                  ...it,
                  status: "error",
                  error: e instanceof Error ? e.message : "Upload failed.",
                }
              : it,
          ),
        );
      }
    }
    setBusy(false);
    await refreshSets(setId).catch(() => undefined);
  }

  async function runAudit() {
    if (!activeSetId) return;
    setAuditBusy(true);
    setAudit(null);
    setAuditError(null);
    setAuditProgress({ done: 0, total: 0 });
    let failedChunks = 0;
    try {
      const started = await startDiscoveryAudit({ data: { setId: activeSetId, allowExternalAI: providerConsent } });
      setAuditProgress({ done: 0, total: started.totalChunks });
      for (const item of started.work) {
        for (let chunkIndex = 0; chunkIndex < item.chunkCount; chunkIndex += 1) {
          try {
            await analyzeDiscoveryChunk({
              data: { setId: activeSetId, analysisId: started.analysisId, fileId: item.fileId, chunkIndex },
            });
          } catch (e) {
            failedChunks += 1;
            setAuditError(e instanceof Error ? e.message : "One analysis chunk failed.");
          }
          setAuditProgress((p) => ({ ...p, done: p.done + 1 }));
        }
      }
      const completed = await completeDiscoveryAudit({
        data: { setId: activeSetId, analysisId: started.analysisId, totalChunks: started.totalChunks },
      });
      setAudit(completed.report);
      setNotice(
        failedChunks > 0
          ? `Audit finished partially: ${failedChunks} chunk(s) need retry. Review the gaps and rerun after resolving the issue.`
          : started.aiAvailable
            ? "Evidence audit completed. Review every candidate against the original record."
            : started.aiConfigured
              ? "Deterministic audit completed. AI claim extraction was disabled because external-provider consent was not given."
              : "Deterministic audit completed. AI claim extraction is unavailable because XAI_API_KEY is not configured.",
      );
    } catch (e) {
      setAuditError(e instanceof Error ? e.message : "Could not complete the discovery audit.");
    } finally {
      setAuditBusy(false);
    }
  }

  function downloadAuditReport() {
    if (!audit) return;
    const blob = new Blob([JSON.stringify(audit, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "nextlaw607-discovery-audit.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function removeSet() {
    if (!activeSetId) return;
    if (!confirmDeleteSet) {
      setConfirmDeleteSet(true);
      return;
    }
    try {
      await deleteDiscoverySet({ data: { setId: activeSetId } });
      setActiveSetId(null);
      setDetail(null);
      setAudit(null);
      setConfirmDeleteSet(false);
      setNotice("Discovery set deleted — files, text and transcripts are gone.");
      await refreshSets();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete the set.");
    }
  }

  async function removeAll() {
    if (!confirmDeleteAll) {
      setConfirmDeleteAll(true);
      return;
    }
    try {
      const res = await deleteAllDiscoveryData();
      setActiveSetId(null);
      setDetail(null);
      setAudit(null);
      setConfirmDeleteAll(false);
      setNotice(
        `Deleted ${res.deletedSets} discovery set(s) — all uploaded discovery data is gone.`,
      );
      await refreshSets();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete discovery data.");
    }
  }

  const activeSet = sets.find((s) => s.id === activeSetId) ?? null;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pb-16">
      <section>
        <Badge tone={holoMode ? "holo" : "accent"}>
          <FileSearch className="mr-1 size-3" /> Discovery
        </Badge>
        <h1 className="mt-3 font-display text-3xl leading-tight tracking-tight md:text-4xl">
          Upload the whole discovery. Find the contradictions.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-normal text-muted">
          Upload documents, audio and video — one file or a whole batch. Text is extracted from
          documents; audio and video are transcribed. Analysis (coming in the next step) compares
          everything together and flags conflicting dates, times, names, locations and statements,
          with exact sources. Findings are leads for a human — ideally a lawyer — to verify, never
          conclusions.
        </p>
        <div className="mt-4">
          <Disclaimer />
        </div>
      </section>

      <section
        className={cn("rounded-xl border border-border bg-surface p-5", holoMode && "holo-card")}
      >
        <h2 className="font-display text-lg">What is stored, and where</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-normal text-muted">
          <li>
            <strong className="text-fg">Original file bytes are temporary.</strong> Upload chunks are staged in the app database while processing and deleted after successful extraction/transcription. Failed or abandoned staging is purged by best-effort cleanup after 24 hours when discovery sets are listed; this is not a guaranteed timed deletion.
          </li>
          <li>
            <strong className="text-fg">What stays:</strong> extracted text or transcripts, file names and sizes are stored in this app&apos;s database under your signed-in account. The app scopes records to your account; provider processing is separate.
          </li>
          <li>
            <strong className="text-fg">Transcription and analysis</strong> send text to the xAI
            service this app already uses (the same key as the triad). If that key is not
            configured, transcription honestly reports itself unavailable instead of inventing a
            transcript.
          </li>
          <li>
            Delete any set, or everything, below — deletion removes the files, text and transcripts
            from the database.
          </li>
        </ul>
        <label className="mt-4 flex items-start gap-2 text-xs leading-normal text-muted">
          <input
            type="checkbox"
            checked={providerConsent}
            onChange={(event) => setProviderConsent(event.target.checked)}
            className="mt-0.5"
          />
          <span>
            I am authorized to send this discovery material to the configured xAI service for audio/video transcription and AI claim extraction. I understand that this is external provider processing, separate from storage in my NextLaw607 account.
          </span>
        </label>
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-danger bg-surface px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-lg border border-ok bg-surface px-4 py-3 text-sm text-ok">{notice}</p>
      )}

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.4fr]">
        <div className="flex flex-col gap-4">
          <article className="rounded-xl border border-border bg-surface p-5">
            <h2 className="font-display text-lg">New discovery set</h2>
            <div className="mt-3 flex flex-col gap-3">
              <div>
                <Label htmlFor="dsc-title">Set name</Label>
                <Input
                  id="dsc-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. People v. Rivera — discovery"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="dsc-matter">Matter (optional)</Label>
                <select
                  id="dsc-matter"
                  value={matterId}
                  onChange={(e) => setMatterId(e.target.value)}
                  className="mt-1 h-11 w-full rounded-md border border-border bg-elevated px-3 text-sm text-fg outline-none focus:border-accent"
                >
                  <option value="">No matter — discovery only</option>
                  {matters.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.caption}
                    </option>
                  ))}
                </select>
              </div>
              <Button onClick={() => void createSet()} disabled={!title.trim()}>
                Create set
              </Button>
            </div>
          </article>

          <article className="rounded-xl border border-border bg-surface p-5">
            <h2 className="font-display text-lg">Your discovery sets</h2>
            {sets.length === 0 ? (
              <p className="mt-2 text-sm text-muted">
                No discovery uploaded yet. Create a set and upload files, or just pick files below —
                a set is created for you.
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-border">
                {sets.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSetId(s.id);
                        setConfirmDeleteSet(false);
                        void refreshSets(s.id);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 py-3 text-left",
                        s.id === activeSetId && "text-accent",
                      )}
                    >
                      <span>
                        <span className="block text-sm text-fg">{s.title}</span>
                        <span className="block text-xs text-subtle">
                          {s.fileCount} file(s) · {s.readyCount} ready
                          {s.failedCount > 0 ? ` · ${s.failedCount} need attention` : ""}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Button variant="danger" size="sm" className="mt-3" onClick={() => void removeAll()}>
              <Trash2 className="size-4" />
              {confirmDeleteAll
                ? "Click again to delete ALL discovery data"
                : "Delete all my discovery data"}
            </Button>
          </article>
        </div>

        <div className="flex flex-col gap-4">
          <article className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg">{activeSet ? activeSet.title : "Upload"}</h2>
              {activeSet && (
                <Button variant="danger" size="sm" onClick={() => void removeSet()}>
                  <Trash2 className="size-4" />
                  {confirmDeleteSet ? "Click again to delete this set" : "Delete set"}
                </Button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPT_ATTR}
              className="hidden"
              onChange={(e) => {
                void uploadFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <input
              ref={folderInputRef}
              type="file"
              multiple
              accept={ACCEPT_ATTR}
              className="hidden"
              onChange={(e) => {
                void uploadFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <Button
              className="mt-3 w-full"
              disabled={busy}
              onClick={() => folderInputRef.current?.click()}
              variant="secondary"
            >
              <Upload className="size-4" />
              Choose an entire discovery folder
            </Button>
            <Button
              className="mt-2 w-full"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="size-4" />
              Choose individual files
            </Button>
            <p className="mt-2 text-xs leading-normal text-subtle">
              Folder uploads preserve relative paths. Files upload in 1.5&nbsp;MB pieces; the current limits are {MAX_FILE_BYTES / 1024 / 1024}&nbsp;MB per file and {MAX_SET_BYTES / 1024 / 1024 / 1024}&nbsp;GB per set. Leave this page open until processing finishes.
            </p>

            {queue.length > 0 && (
              <ul className="mt-4 flex flex-col gap-3">
                {queue.map((item) => (
                  <li key={item.id} className="rounded-lg border border-border bg-elevated p-3">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate text-fg">{item.name}</span>
                      <span className="shrink-0 text-xs text-subtle">
                        {formatBytes(item.sizeBytes)} · {item.uploadedChunks}/{item.totalChunks}{" "}
                        pieces
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-border">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          item.status === "error" ? "bg-danger" : "bg-accent",
                        )}
                        style={{
                          width: `${Math.round((item.uploadedChunks / Math.max(item.totalChunks, 1)) * 100)}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {item.status === "done" && "Ready — text extracted / transcribed."}
                      {item.status === "processing" && "Extracting text / transcribing…"}
                      {item.status === "uploading" && "Uploading…"}
                      {item.status === "queued" && "Queued…"}
                      {item.status === "error" && (item.error ?? "Failed.")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </article>

          {detail && (
            <article className="rounded-xl border border-border bg-surface p-5">
              <h2 className="font-display text-lg">Files in this set</h2>
              {detail.files.length === 0 ? (
                <p className="mt-2 text-sm text-muted">No files yet — upload above.</p>
              ) : (
                <ul className="mt-3 flex flex-col gap-3">
                  {detail.files.map((file) => {
                    const text = detail.texts[file.id];
                    const open = openFileId === file.id;
                    return (
                      <li key={file.id} className="rounded-lg border border-border bg-elevated">
                        <button
                          type="button"
                          onClick={() => setOpenFileId(open ? null : file.id)}
                          className="flex w-full items-center justify-between gap-3 p-3 text-left"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <FileText className="size-4 shrink-0 text-muted" />
                            <span className="truncate text-sm text-fg">{file.name}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-2">
                            <span className="text-xs text-subtle">
                              {formatBytes(file.sizeBytes)}
                            </span>
                            <Badge tone={statusTone(file.status)}>{statusLabel(file.status)}</Badge>
                          </span>
                        </button>
                        {file.error && (
                          <p className="flex items-start gap-2 px-3 pb-2 text-xs leading-normal text-warn">
                            <AlertTriangle className="mt-0.5 size-3 shrink-0" />
                            {file.error}
                          </p>
                        )}
                        {open && text && (
                          <div className="border-t border-border p-3">
                            <p className="text-xs text-subtle">
                              {text.source === "transcribed"
                                ? "Transcript — check it against the recording; automated transcription can mishear names and numbers."
                                : "Extracted text — check it against the original document."}
                            </p>
                            <ol className="mt-2 flex flex-col gap-2">
                              {text.segments.map((seg, i) => (
                                <li key={i} className="text-sm leading-normal">
                                  <span className="mr-2 font-mono text-xs text-accent">
                                    {seg.page != null
                                      ? `p. ${seg.page}`
                                      : formatTimestamp(seg.start)}
                                  </span>
                                  <span className="text-fg">{seg.text}</span>
                                </li>
                              ))}
                            </ol>
                            {text.segments.length === 0 && (
                              <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap text-sm leading-normal text-fg">
                                {text.content}
                              </pre>
                            )}
                          </div>
                        )}
                        {open && !text && (
                          <p className="border-t border-border p-3 text-sm text-muted">
                            No text yet for this file.
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="mt-5 border-t border-border pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base">Run evidence and defense-issue audit</h3>
                    <p className="mt-1 max-w-xl text-xs leading-normal text-subtle">
                      Compares extracted claims across files, builds a sourced timeline, flags procedural review leads,
                      and identifies unreadable or missing material. Model quotations are retained only when verified
                      against the source text.
                    </p>
                  </div>
                  <Button onClick={() => void runAudit()} disabled={auditBusy || busy || detail.files.length === 0}>
                    <FileSearch className="size-4" />
                    {auditBusy ? "Auditing…" : "Run full audit"}
                  </Button>
                </div>
                {auditBusy && (
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-subtle">
                      <span>Processing source chunks</span>
                      <span>{auditProgress.done}/{auditProgress.total}</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-border">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${auditProgress.total ? Math.round(auditProgress.done / auditProgress.total * 100) : 0}%` }} />
                    </div>
                  </div>
                )}
                {auditError && <p role="alert" className="mt-3 text-xs text-warn">{auditError}</p>}
              </div>
              {audit && (
                <div className="mt-5 flex flex-col gap-4 border-t border-border pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg">Audit report</h3>
                    <Button size="sm" variant="secondary" onClick={downloadAuditReport}>Export JSON</Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                    {[
                      ["Files", audit.coverage.totalFiles],
                      ["Readable", audit.coverage.readableFiles],
                      ["Unresolved", audit.coverage.unreadableFiles],
                      ["Conflict candidates", audit.contradictions.length],
                      ["Timeline entries", audit.timeline.length],
                      ["Legal issue leads", audit.legalIssueLeads.length],
                      ["Claims", audit.coverage.claimCount],
                      ["Chunks", audit.coverage.chunkCount],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-lg border border-border bg-elevated p-3">
                        <div className="text-xl font-semibold text-fg">{value}</div>
                        <div className="text-xs text-subtle">{label}</div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-subtle">
                    Claim extraction: {audit.coverage.aiExtraction}. A candidate discrepancy is not proof of falsity.
                  </p>
                  <section>
                    <h4 className="font-semibold text-sm">Potential contradictions</h4>
                    {audit.contradictions.length === 0 ? (
                      <p className="mt-1 text-sm text-muted">No cross-file contradiction candidates were generated. This is not proof that the record is consistent.</p>
                    ) : (
                      <ul className="mt-2 flex flex-col gap-3">
                        {audit.contradictions.map((finding) => (
                          <li key={finding.id} className="rounded-lg border border-border p-3">
                            <div className="font-medium text-sm">{finding.title}</div>
                            <p className="mt-1 text-xs text-muted">{finding.explanation}</p>
                            <ul className="mt-2 flex flex-col gap-2">
                              {finding.sources.map((source, index) => (
                                <li key={`${source.fileId}-${index}`} className="text-xs">
                                  <span className="font-semibold">{source.fileName}</span> · {source.locator} · value: {source.value}
                                  <blockquote className="mt-1 border-l-2 border-border pl-2 text-muted">“{source.quote}”</blockquote>
                                </li>
                              ))}
                            </ul>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                  <section>
                    <h4 className="font-semibold text-sm">Full legal and procedural review checklist</h4>
                    {audit.legalIssueLeads.length === 0 ? (
                      <p className="mt-1 text-sm text-muted">No keyword-triggered issue leads. Manual legal review remains necessary.</p>
                    ) : (
                      <ul className="mt-2 flex flex-col gap-3">
                        {audit.legalIssueLeads.map((issue) => (
                          <li key={issue.id} className="rounded-lg border border-border p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-medium text-sm">{issue.title}</span>
                              <span className="text-xs text-subtle">{issue.triggered ? "Keyword hit" : "Baseline review"}</span>
                            </div>
                            <p className="mt-1 text-xs text-muted">{issue.category}: {issue.whyFlagged}</p>
                            <ol className="mt-2 list-decimal pl-5 text-xs text-muted">
                              {issue.reviewSteps.map((step) => <li key={step}>{step}</li>)}
                            </ol>
                            <p className="mt-2 text-xs text-subtle">{issue.triggered ? `Matched files: ${issue.matchingFiles.map((f) => f.fileName).join(", ")}` : "No keyword hit; manual review remains required."}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                  <section>
                    <h4 className="font-semibold text-sm">Unresolved / unreadable evidence</h4>
                    {audit.gaps.length === 0 ? <p className="mt-1 text-sm text-muted">No extraction gaps were recorded.</p> : (
                      <ul className="mt-2 list-disc pl-5 text-xs text-muted">
                        {audit.gaps.map((gap) => <li key={gap.fileId}>{gap.fileName} — {gap.status}: {gap.reason}</li>)}
                      </ul>
                    )}
                  </section>
                  <section>
                    <h4 className="font-semibold text-sm">Chronology (explicit dates only)</h4>
                    {audit.timeline.length === 0 ? <p className="mt-1 text-sm text-muted">No explicit dates were extracted.</p> : (
                      <ol className="mt-2 max-h-80 overflow-auto flex flex-col gap-2">
                        {audit.timeline.slice(0, 100).map((item, index) => (
                          <li key={`${item.fileId}-${index}`} className="text-xs">
                            <span className="font-mono text-accent">{item.date}{item.time ? ` ${item.time}` : ""}</span> · {item.fileName} · {item.locator}
                            <blockquote className="mt-1 border-l-2 border-border pl-2 text-muted">{item.quote}</blockquote>
                          </li>
                        ))}
                      </ol>
                    )}
                  </section>
                  {audit.duplicateTextGroups.length > 0 && (
                    <section>
                      <h4 className="font-semibold text-sm">Duplicate extracted text</h4>
                      <ul className="mt-1 list-disc pl-5 text-xs text-muted">
                        {audit.duplicateTextGroups.map((group, index) => <li key={index}>{group.fileNames.join(" ↔ ")}</li>)}
                      </ul>
                    </section>
                  )}
                  <section>
                    <h4 className="font-semibold text-sm">Limitations and verification gates</h4>
                    <ul className="mt-1 list-disc pl-5 text-xs text-muted">
                      {audit.limitations.map((line) => <li key={line}>{line}</li>)}
                    </ul>
                  </section>
                </div>
              )}
            </article>
          )}
        </div>
      </section>
    </div>
  );
}
