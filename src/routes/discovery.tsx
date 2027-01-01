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
  getDiscoveryStorageStatus,
  listDiscoverySets,
  uploadDiscoveryChunk,
} from "@/lib/discovery/server";
import {
  ACCEPT_ATTR,
  CHUNK_BYTES,
  MAX_FILE_BYTES,
  formatTimestamp,
  kindForFile,
  type DiscoveryFileRow,
  type DiscoveryFileText,
  type DiscoverySetSummary,
} from "@/lib/discovery/types";
import { chunkCountForSize } from "@/lib/discovery/chunk";
import { getLatestDiscoveryAnalysis, runDiscoveryAnalysis } from "@/lib/discovery/analysis-rpc";
import {
  WIZARD_STEPS,
  classifyDocClass,
  dedupeKey,
  formatBytes as wizardFormatBytes,
  overallProgress,
  shouldAutoAnalyze,
  type WizardStep,
} from "@/lib/discovery/wizard";
import { CLOUD_PROVIDERS, providerConfigured, type CloudProviderId } from "@/lib/discovery/cloud";
import {
  NY_COUNTIES,
  departmentLabel,
  jurisdictionForCounty,
} from "@/lib/discovery/jurisdiction";
import {
  CASELAW_TREATMENT_LABEL,
  checkTreatment,
  getCaselawSourceStatus,
  searchCaselaw,
  type CheckTreatmentResult,
  type SearchCaselawResult,
} from "@/lib/discovery/caselaw-rpc";
import {
  getCloudImportStatus,
  getUploadResumeState,
  importCloudFiles,
} from "@/lib/discovery/cloud-rpc";
import type { AnalysisResult, DocClass } from "@/lib/discovery/analysis-types";
import { useCounsel } from "@/lib/store";
import { checkBrief } from "@/lib/parity/brief-check";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/discovery")({ component: Discovery });

type QueueItem = {
  id: string;
  name: string;
  sizeBytes: number;
  uploadedChunks: number;
  totalChunks: number;
  status: "queued" | "uploading" | "processing" | "done" | "error" | "paused" | "duplicate";
  error?: string;
  docClass: DocClass;
};

type StagedFile = {
  id: string;
  file: File;
  path: string;
  docClass: DocClass;
  duplicateInBatch: boolean;
};

type CloudStatus = Awaited<ReturnType<typeof getCloudImportStatus>>;

function loadScript(src: string, attrs: Record<string, string> = {}): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const el = document.createElement("script");
    el.src = src;
    el.async = true;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.appendChild(el);
  });
}

async function sha256Hex(file: File): Promise<string | undefined> {
  // Whole-file hash only for modest files; the server backfills the hash
  // from uploaded bytes for large ones (dedupe then applies on re-upload).
  if (file.size > 50 * 1024 * 1024 || !crypto?.subtle) return undefined;
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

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
  const [openFileId, setOpenFileId] = useState<string | null>(null);
  const [confirmDeleteSet, setConfirmDeleteSet] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [docClass, setDocClass] = useState<DocClass>("discovery");
  const [analysis, setAnalysis] = useState<(AnalysisResult & { report?: string }) | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<WizardStep>("source");
  const [staged, setStaged] = useState<StagedFile[]>([]);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const queueFilesRef = useRef(new Map<string, File>());
  const [dragOver, setDragOver] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<CloudStatus | null>(null);
  const [cloudBusy, setCloudBusy] = useState<string | null>(null);
  const [manualProvider, setManualProvider] = useState<CloudProviderId>("google-drive");
  const [manualRef, setManualRef] = useState("");
  const [manualToken, setManualToken] = useState("");
  const [county, setCounty] = useState("Broome");
  const [caselawQuery, setCaselawQuery] = useState("");
  const [caselawResult, setCaselawResult] = useState<SearchCaselawResult | null>(null);
  const [treatmentCitation, setTreatmentCitation] = useState("");
  const [treatment, setTreatment] = useState<CheckTreatmentResult | null>(null);
  const [caselawBusy, setCaselawBusy] = useState(false);
  const [sourceStatus, setSourceStatus] = useState<Awaited<ReturnType<typeof getCaselawSourceStatus>> | null>(null);
  const [storageStatus, setStorageStatus] = useState<Awaited<ReturnType<typeof getDiscoveryStorageStatus>> | null>(null);

  async function refreshSets(selectId?: string) {
    const list = await listDiscoverySets();
    setSets(list);
    const id = selectId ?? activeSetId;
    if (id) {
      const d = await getDiscoverySet({ data: { setId: id } });
      setDetail(d);
      setAnalysis(await getLatestDiscoveryAnalysis({ data: { setId: id } }).catch(() => null));
    }
  }

  useEffect(() => {
    refreshSets().catch((e) =>
      setError(e instanceof Error ? e.message : "Could not load discovery sets."),
    );
    getCloudImportStatus().then(setCloudStatus).catch(() => setCloudStatus(null));
    getCaselawSourceStatus().then(setSourceStatus).catch(() => setSourceStatus(null));
    getDiscoveryStorageStatus().then(setStorageStatus).catch(() => setStorageStatus(null));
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

  function stageFiles(fileList: FileList | File[] | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setNotice(null);
    const files = [...fileList];
    const rejected = files.filter((f) => !kindForFile(f.name, f.type) || f.size > MAX_FILE_BYTES);
    if (rejected.length > 0) {
      setError(
        `Skipped ${rejected.length} file(s): only PDF, DOCX, TXT, ZIP, MP3, WAV, M4A, MP4, MOV up to ${MAX_FILE_BYTES / 1024 / 1024} MB each.`,
      );
    }
    const accepted = files.filter((f) => kindForFile(f.name, f.type) && f.size <= MAX_FILE_BYTES);
    if (accepted.length === 0) return;
    setStaged((prev) => {
      const seen = new Set(prev.map((it) => dedupeKey(it.file.name, it.file.size)));
      const next = [...prev];
      for (const file of accepted) {
        const path = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
        const key = dedupeKey(file.name, file.size);
        next.push({
          id: crypto.randomUUID(),
          file,
          path,
          docClass: classifyDocClass(path),
          duplicateInBatch: seen.has(key),
        });
        seen.add(key);
      }
      return next;
    });
    setStep("review");
  }

  async function waitWhilePaused(itemId: string) {
    while (pausedRef.current) {
      setQueue((q) =>
        q.map((it) => (it.id === itemId && it.status === "uploading" ? { ...it, status: "paused" } : it)),
      );
      await new Promise((r) => setTimeout(r, 400));
    }
    setQueue((q) =>
      q.map((it) => (it.id === itemId && it.status === "paused" ? { ...it, status: "uploading" } : it)),
    );
  }

  async function uploadOne(setId: string, stagedItem: StagedFile): Promise<string> {
    const file = stagedItem.file;
    // Resume: reuse the file id from an interrupted attempt of the same file.
    const resumeKey = `nextlaw-upload:${setId}:${dedupeKey(file.name, file.size)}`;
    const fileId = localStorage.getItem(resumeKey) ?? crypto.randomUUID();
    localStorage.setItem(resumeKey, fileId);
    queueFilesRef.current.set(fileId, file);
    const totalChunks = chunkCountForSize(file.size);
    setQueue((q) => [
      ...q.filter((it) => it.id !== fileId),
      {
        id: fileId, name: stagedItem.path, sizeBytes: file.size, uploadedChunks: 0,
        totalChunks, status: "queued", docClass: stagedItem.docClass,
      },
    ]);
    const contentHash = await sha256Hex(file).catch(() => undefined);
    let received = new Set<number>();
    try {
      const state = await getUploadResumeState({ data: { setId, fileId } });
      received = new Set(state.receivedIndexes);
      if (state.status === "ready") {
        setQueue((q) => q.map((it) => it.id === fileId
          ? { ...it, status: "done", uploadedChunks: totalChunks } : it));
        localStorage.removeItem(resumeKey);
        return "done";
      }
    } catch { /* fresh upload */ }
    let sent = received.size;
    setQueue((q) => q.map((it) => it.id === fileId
      ? { ...it, status: "uploading", uploadedChunks: sent } : it));
    for (let index = 0; index < totalChunks; index += 1) {
      if (received.has(index)) continue;
      await waitWhilePaused(fileId);
      const slice = file.slice(index * CHUNK_BYTES, (index + 1) * CHUNK_BYTES);
      const buf = await slice.arrayBuffer();
      const res = await uploadDiscoveryChunk({
        data: {
          setId, fileId, name: file.name, mimeType: file.type,
          docClass: stagedItem.docClass, sizeBytes: file.size, index, totalChunks,
          chunkBase64: arrayBufferToBase64(buf), contentHash,
        },
      }) as { duplicate?: boolean };
      if (res.duplicate) {
        setQueue((q) => q.map((it) => it.id === fileId
          ? { ...it, status: "duplicate", uploadedChunks: totalChunks,
              error: "Already in this set (same content) — skipped." } : it));
        localStorage.removeItem(resumeKey);
        return "duplicate";
      }
      sent += 1;
      setQueue((q) => q.map((it) => it.id === fileId
        ? { ...it, status: "uploading", uploadedChunks: sent } : it));
    }
    setQueue((q) => q.map((it) => (it.id === fileId ? { ...it, status: "processing" } : it)));
    const done = await finalizeDiscoveryFile({ data: { setId, fileId } });
    localStorage.removeItem(resumeKey);
    const status = done.status === "ready" ? "done" : "error";
    setQueue((q) => q.map((it) => it.id === fileId ? {
      ...it, status,
      error: done.status === "transcription_unavailable"
        ? "Transcription unavailable — the xAI key is not configured. The file was kept; no transcript was invented."
        : done.status === "failed" ? "Ingest failed — see the file list for detail." : undefined,
    } : it));
    return status;
  }

  async function processStaged(items: StagedFile[]) {
    if (items.length === 0) return;
    setStep("process");
    setBusy(true);
    setError(null);
    let setId: string;
    try {
      setId = await ensureActiveSet();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create a discovery set.");
      setBusy(false);
      return;
    }
    const results: string[] = [];
    for (const item of items) {
      try {
        results.push(await uploadOne(setId, item));
      } catch (e) {
        results.push("error");
        setQueue((q) => q.map((it) => it.name === item.path && it.status !== "done"
          ? { ...it, status: "error", error: e instanceof Error ? e.message : "Upload failed." }
          : it));
      }
    }
    setStaged((prev) => prev.filter((it) => !items.some((i) => i.id === it.id)));
    setBusy(false);
    await refreshSets(setId).catch(() => undefined);
    // Defenses assemble automatically once the batch lands.
    if (shouldAutoAnalyze(results.map((status) => ({ status }))) && results.includes("done")) {
      setStep("report");
      setAnalyzing(true);
      try {
        setAnalysis(await runDiscoveryAnalysis({ data: { setId, jurisdiction: county } }));
        setCategoryFilter("all");
        setNotice("Upload complete — defenses, discrepancies and controlling authority are assembled below.");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Auto-analysis failed — use Run analysis below.");
      } finally { setAnalyzing(false); }
    }
  }

  async function retryItem(item: QueueItem) {
    const file = queueFilesRef.current.get(item.id);
    if (!file || !activeSetId) {
      setError("Re-select that file to retry — the browser no longer holds it after a reload.");
      return;
    }
    setBusy(true);
    const result = await uploadOne(activeSetId, {
      id: item.id, file, path: item.name, docClass: item.docClass, duplicateInBatch: false,
    }).catch((e) => {
      setQueue((q) => q.map((it) => it.id === item.id
        ? { ...it, status: "error", error: e instanceof Error ? e.message : "Retry failed." } : it));
      return "error";
    });
    setBusy(false);
    await refreshSets(activeSetId).catch(() => undefined);
    if (result === "done") void runAnalysis();
  }

  async function importFromCloud(
    provider: CloudProviderId,
    items: { id?: string; name: string; mimeType?: string; sizeBytes?: number; downloadUrl?: string }[],
    accessToken?: string,
  ) {
    if (items.length === 0) return;
    setCloudBusy(provider);
    setError(null);
    try {
      const setId = await ensureActiveSet();
      setStep("process");
      const { results } = await importCloudFiles({
        data: {
          setId, provider, accessToken,
          items: items.map((it) => ({ ...it, docClass: classifyDocClass(it.name) })),
        },
      });
      const ok = results.filter((r) => r.status === "ready").length;
      const dup = results.filter((r) => r.status === "duplicate").length;
      const bad = results.filter((r) => r.status !== "ready" && r.status !== "duplicate");
      setNotice(`Cloud import: ${ok} imported${dup ? `, ${dup} duplicate(s) skipped` : ""}` +
        (bad.length ? `, ${bad.length} failed (${bad.map((b) => `${b.name}: ${b.error ?? b.status}`).join("; ")})` : "") + ".");
      await refreshSets(setId).catch(() => undefined);
      if (ok > 0) { setStep("report"); void runAnalysisFor(setId); }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Cloud import failed.");
    } finally { setCloudBusy(null); }
  }

  async function runAnalysisFor(setId: string) {
    setAnalyzing(true);
    try {
      setAnalysis(await runDiscoveryAnalysis({ data: { setId, jurisdiction: county } }));
      setCategoryFilter("all");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Auto-analysis failed — use Run analysis below.");
    } finally { setAnalyzing(false); }
  }

  const clientEnv = {
    VITE_GOOGLE_CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined,
    VITE_GOOGLE_API_KEY: import.meta.env.VITE_GOOGLE_API_KEY as string | undefined,
    VITE_DROPBOX_APP_KEY: import.meta.env.VITE_DROPBOX_APP_KEY as string | undefined,
    VITE_ONEDRIVE_CLIENT_ID: import.meta.env.VITE_ONEDRIVE_CLIENT_ID as string | undefined,
    VITE_BOX_CLIENT_ID: import.meta.env.VITE_BOX_CLIENT_ID as string | undefined,
  };

  async function openCloudPicker(provider: CloudProviderId) {
    setError(null);
    try {
      if (provider === "google-drive") {
        await loadScript("https://apis.google.com/js/api.js");
        await loadScript("https://accounts.google.com/gsi/client");
        const g = window as unknown as Record<string, any>;
        await new Promise<void>((res) => g.gapi.load("picker", () => res()));
        const tokenClient = g.google.accounts.oauth2.initTokenClient({
          client_id: clientEnv.VITE_GOOGLE_CLIENT_ID,
          scope: "https://www.googleapis.com/auth/drive.file",
          callback: (resp: { access_token?: string }) => {
            if (!resp.access_token) return;
            const picker = new g.google.picker.PickerBuilder()
              .addView(new g.google.picker.DocsView().setIncludeFolders(true).setSelectFolderEnabled(false))
              .enableFeature(g.google.picker.Feature.MULTISELECT_ENABLED)
              .setOAuthToken(resp.access_token)
              .setDeveloperKey(clientEnv.VITE_GOOGLE_API_KEY)
              .setCallback((data: Record<string, any>) => {
                if (data.action !== g.google.picker.Action.PICKED) return;
                const docs = (data.docs ?? []) as Record<string, any>[];
                void importFromCloud("google-drive",
                  docs.map((d) => ({ id: String(d.id), name: String(d.name), mimeType: String(d.mimeType ?? "") })),
                  resp.access_token);
              })
              .build();
            picker.setVisible(true);
          },
        });
        tokenClient.requestAccessToken();
      } else if (provider === "dropbox") {
        await loadScript("https://www.dropbox.com/static/api/2/dropins.js",
          { id: "dropboxjs", "data-app-key": clientEnv.VITE_DROPBOX_APP_KEY ?? "" });
        const g = window as unknown as Record<string, any>;
        g.Dropbox.choose({
          linkType: "direct", multiselect: true,
          extensions: [".pdf", ".docx", ".txt", ".zip", ".mp3", ".wav", ".m4a", ".mp4", ".mov"],
          success: (files: Record<string, any>[]) => void importFromCloud("dropbox",
            files.map((f) => ({ name: String(f.name), downloadUrl: String(f.link), sizeBytes: Number(f.bytes ?? 0) }))),
        });
      } else if (provider === "onedrive") {
        await loadScript("https://js.live.net/v7.2/OneDrive.js");
        const g = window as unknown as Record<string, any>;
        g.OneDrive.open({
          clientId: clientEnv.VITE_ONEDRIVE_CLIENT_ID, action: "download", multiSelect: true,
          advanced: { filter: ".pdf,.docx,.txt,.zip,.mp3,.wav,.m4a,.mp4,.mov" },
          success: (resp: Record<string, any>) => void importFromCloud("onedrive",
            ((resp.value ?? []) as Record<string, any>[]).map((f) => ({
              id: String(f.id), name: String(f.name),
              downloadUrl: String(f["@microsoft.graph.downloadUrl"] ?? ""),
              sizeBytes: Number(f.size ?? 0),
            }))),
          error: (e: unknown) => setError(`OneDrive picker failed: ${String(e)}`),
        });
      } else {
        setNotice("Box: paste a Box file ID and a read-only access token in the manual import below — Box has no keyless picker.");
        setManualProvider("box");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not open the cloud picker.");
    }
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
      setConfirmDeleteAll(false);
      setNotice(
        `Deleted ${res.deletedSets} discovery set(s) — all uploaded discovery data is gone.`,
      );
      await refreshSets();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete discovery data.");
    }
  }

  async function runAnalysis() {
    if (!activeSetId) return;
    setError(null);
    await runAnalysisFor(activeSetId);
  }

  function downloadReport() {
    if (!analysis?.report) return;
    const url = URL.createObjectURL(new Blob([analysis.report], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url; a.download = "discovery-analysis-report.md"; a.click();
    URL.revokeObjectURL(url);
  }

  const activeSet = sets.find((s) => s.id === activeSetId) ?? null;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-1 pb-[max(4rem,env(safe-area-inset-bottom))]">
      <section>
        <Badge tone={holoMode ? "holo" : "accent"}>
          <FileSearch className="mr-1 size-3" /> Discovery
        </Badge>
        <h1 className="mt-3 font-display text-3xl leading-tight tracking-tight md:text-4xl">
          Upload the whole discovery. Find the contradictions.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-normal text-muted">
          Upload documents, audio and video — one file or a whole batch. Text is extracted from
          documents; audio and video are transcribed. Analysis compares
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
            <strong className="text-fg">Original file bytes are never kept.</strong> During upload,
            file pieces sit briefly in the app database and are deleted as soon as text is extracted
            or transcribed — or after 24 hours if an upload is abandoned.
          </li>
          <li>
            <strong className="text-fg">What stays:</strong> the extracted text or transcript, plus
            file names and sizes — in this app&apos;s own database
            {storageStatus
              ? storageStatus.authEnabled
                ? ", scoped to your signed-in account."
                : ". Sign-in is currently disabled on this deployment, so do not treat this as a private account vault."
              : " (checking sign-in and storage status…)"}{" "}
            Nothing is used for training.
            {storageStatus ? <> Storage: <strong className="text-fg">{storageStatus.label}</strong></> : null}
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
      </section>

      <nav aria-label="Upload steps" className="flex flex-wrap gap-2">
        {WIZARD_STEPS.map((ws, i) => (
          <span key={ws.id} title={ws.help}
            className={cn("flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm",
              step === ws.id ? "border-accent text-accent" : "border-border text-muted")}>
            <span className="font-mono text-xs">{i + 1}</span> {ws.label}
          </span>
        ))}
      </nav>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-danger bg-surface px-4 py-3 text-sm text-danger"
        >
          {error}
          {/unauthorized/i.test(error) && (
            <>
              {" "}
              <a href="/login" className="underline">
                Sign in or create your account
              </a>{" "}
              to reach your private discovery sets.
            </>
          )}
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
                  placeholder="e.g. People v. Smith — discovery / motion"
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
              onChange={(e) => { stageFiles(e.target.files); e.target.value = ""; }}
            />
            <input
              ref={folderInputRef}
              type="file"
              multiple
              // @ts-expect-error webkitdirectory is not in React types
              webkitdirectory=""
              className="hidden"
              onChange={(e) => { stageFiles(e.target.files); e.target.value = ""; }}
            />
            <div
              role="button" tabIndex={0}
              aria-label="Drop discovery files or a ZIP here, or tap to choose files"
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => { if (e.key === "Enter") fileInputRef.current?.click(); }}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); stageFiles(e.dataTransfer.files); }}
              className={cn("mt-3 flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-5 text-center",
                dragOver ? "border-accent bg-elevated" : "border-border")}
            >
              <Upload className="size-6 text-accent" />
              <span className="text-sm text-fg">Drag &amp; drop the whole discovery here — files, folders of files, or a ZIP</span>
              <span className="text-xs text-subtle">or tap to choose files · PDF, DOCX, TXT, ZIP, MP3, WAV, M4A, MP4, MOV</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="ghost" className="min-h-11" onClick={() => folderInputRef.current?.click()}>
                Choose a folder
              </Button>
              <Button variant="ghost" className="min-h-11" onClick={() => fileInputRef.current?.click()}>
                Choose files
              </Button>
              {busy && (
                <Button variant="ghost" className="min-h-11" onClick={() => {
                  pausedRef.current = !pausedRef.current; setPaused(pausedRef.current);
                }}>
                  {paused ? "Resume uploads" : "Pause uploads"}
                </Button>
              )}
            </div>
            <p className="mt-2 text-xs leading-normal text-subtle">
              Large files upload in 1.5&nbsp;MB pieces and resume where they left off if interrupted.
              Per-file limit {MAX_FILE_BYTES / 1024 / 1024}&nbsp;MB, 1&nbsp;GB per set. ZIPs expand
              on the server (max 500 files inside). Duplicates already in the set are skipped.
              When the batch finishes, defenses assemble automatically below.
            </p>

            {staged.length > 0 && (
              <div className="mt-4 rounded-lg border border-border bg-elevated p-3">
                <h3 className="text-sm text-fg">
                  Review {staged.length} file(s) · {wizardFormatBytes(staged.reduce((a, i) => a + i.file.size, 0))}
                </h3>
                <p className="mt-1 text-xs text-subtle">
                  Type is guessed from the name/path — fix any that are wrong before uploading.
                </p>
                <ul className="mt-3 flex max-h-80 flex-col gap-2 overflow-auto">
                  {staged.map((item) => (
                    <li key={item.id} className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="min-w-0 flex-1 truncate text-fg">{item.path}</span>
                      <span className="text-xs text-subtle">{wizardFormatBytes(item.file.size)}</span>
                      {item.duplicateInBatch && <Badge tone="warn">duplicate in batch</Badge>}
                      <select aria-label={`Type for ${item.path}`} value={item.docClass}
                        onChange={(e) => setStaged((prev) => prev.map((it) =>
                          it.id === item.id ? { ...it, docClass: e.target.value as DocClass } : it))}
                        className="h-11 rounded-md border border-border bg-surface px-2 text-xs text-fg">
                        <option value="discovery">Discovery</option>
                        <option value="motion">Motion / brief</option>
                        <option value="minutes">Court minutes</option>
                        <option value="grand_jury_minutes">Grand jury minutes</option>
                      </select>
                      <Button variant="ghost" size="sm" className="min-h-11"
                        onClick={() => setStaged((prev) => prev.filter((it) => it.id !== item.id))}>
                        Remove
                      </Button>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button className="min-h-11" disabled={busy}
                    onClick={() => void processStaged(staged.filter((i) => !i.duplicateInBatch))}>
                    Upload {staged.filter((i) => !i.duplicateInBatch).length} file(s) &amp; build defenses
                  </Button>
                  <Button variant="ghost" className="min-h-11" onClick={() => setStaged([])}>
                    Clear
                  </Button>
                </div>
              </div>
            )}

            <div className="mt-4 rounded-lg border border-border bg-elevated p-3">
              <h3 className="text-sm text-fg">Import from cloud storage</h3>
              <p className="mt-1 text-xs leading-normal text-subtle">
                Read-only. Files are downloaded to the server, text is extracted, and the original
                is not kept — same rule as uploads. Tokens are used once for the download and
                never stored.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CLOUD_PROVIDERS.map((provider) => {
                  const configured = providerConfigured(provider.id, clientEnv) ||
                    (cloudStatus?.providers.find((c) => c.id === provider.id)?.configured ?? false);
                  return (
                    <Button key={provider.id} variant="ghost" className="min-h-11"
                      disabled={!configured || cloudBusy !== null}
                      title={configured ? provider.scopeNote : "Not configured — see setup steps below"}
                      onClick={() => void openCloudPicker(provider.id)}>
                      {cloudBusy === provider.id ? "Importing…" : provider.label}
                      {configured ? "" : " (not configured)"}
                    </Button>
                  );
                })}
              </div>
              {CLOUD_PROVIDERS.filter((provider) => !providerConfigured(provider.id, clientEnv)).map((provider) => (
                <details key={provider.id} className="mt-2 text-xs leading-normal text-muted">
                  <summary className="min-h-11 cursor-pointer py-2 text-fg">
                    Set up {provider.label} ({provider.clientEnvVars.join(" + ")})
                  </summary>
                  <ol className="list-decimal space-y-1 pl-5">
                    {provider.setupSteps.map((stepText) => <li key={stepText}>{stepText}</li>)}
                  </ol>
                  <p className="mt-1 text-subtle">{provider.scopeNote}</p>
                </details>
              ))}
              <div className="mt-3 flex flex-col gap-2">
                <p className="text-xs text-subtle">
                  Manual import (any provider): paste a file ID or direct download link, plus a
                  read-only access token if the provider needs one.
                </p>
                <div className="flex flex-wrap gap-2">
                  <select aria-label="Cloud provider" value={manualProvider}
                    onChange={(e) => setManualProvider(e.target.value as CloudProviderId)}
                    className="h-11 rounded-md border border-border bg-surface px-2 text-sm text-fg">
                    {CLOUD_PROVIDERS.map((provider) => (
                      <option key={provider.id} value={provider.id}>{provider.label}</option>
                    ))}
                  </select>
                  <Input aria-label="File ID or download link" value={manualRef}
                    onChange={(e) => setManualRef(e.target.value)}
                    placeholder="File ID or https:// download link" className="min-w-52 flex-1" />
                  <Input aria-label="Access token (optional)" type="password" value={manualToken}
                    onChange={(e) => setManualToken(e.target.value)}
                    placeholder="Access token (if needed)" className="min-w-44 flex-1" />
                  <Button className="min-h-11" disabled={!manualRef.trim() || cloudBusy !== null}
                    onClick={() => {
                      const ref = manualRef.trim();
                      const isUrl = ref.startsWith("https://");
                      const name = isUrl
                        ? decodeURIComponent(ref.split("/").pop()?.split("?")[0] || "cloud-file")
                        : `cloud-file-${ref.slice(0, 8)}`;
                      void importFromCloud(manualProvider,
                        [{ id: isUrl ? undefined : ref, name, downloadUrl: isUrl ? ref : undefined }],
                        manualToken.trim() || undefined);
                      setManualToken("");
                    }}>
                    Import
                  </Button>
                </div>
              </div>
            </div>

            {queue.length > 0 && (
              <>
              <p className="mt-4 text-sm text-muted">
                Overall: {overallProgress(queue).percent}% · {overallProgress(queue).done} done
                {overallProgress(queue).failed > 0 ? ` · ${overallProgress(queue).failed} failed` : ""}
                {" "}of {overallProgress(queue).total}
              </p>
              <ul className="mt-2 flex flex-col gap-3">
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
                      {item.status === "paused" && "Paused — tap Resume uploads to continue."}
                      {item.status === "duplicate" && (item.error ?? "Duplicate skipped.")}
                    </p>
                    {item.status === "error" && (
                      <Button variant="ghost" size="sm" className="mt-2 min-h-11"
                        disabled={busy} onClick={() => void retryItem(item)}>
                        Retry (resumes from received pieces)
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
              </>
            )}
          </article>


          <article className="rounded-xl border border-border bg-surface p-5">
            <h2 className="font-display text-lg">What are you uploading?</h2>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Document type">
              {([
                ["discovery", "Discovery"],
                ["motion", "Motion / brief"],
                ["minutes", "Court minutes / transcript"],
                ["grand_jury_minutes", "Grand jury minutes"],
              ] as [DocClass, string][]).map(([value, label]) => (
                <button key={value} type="button" onClick={() => setDocClass(value)}
                  className={cn("min-h-11 rounded-md border px-3 text-sm",
                    docClass === value ? "border-accent text-accent" : "border-border text-muted")}>
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs leading-normal text-subtle">
              Motions/briefs get a motion scan below (citations, unfinished markers, sections).
              Minutes are cross-checked against the paperwork — testimony vs reports, objections
              preserved or not, rulings — with page/line cites. Only upload grand jury minutes you
              lawfully possess.
            </p>
          </article>

          <article className="rounded-xl border border-border bg-surface p-5">
            <h2 className="font-display text-lg">Jurisdiction &amp; case-law check</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Label htmlFor="dsc-county">County</Label>
              <select id="dsc-county" value={county} onChange={(e) => setCounty(e.target.value)}
                className="h-11 rounded-md border border-border bg-elevated px-3 text-sm text-fg">
                {NY_COUNTIES.map((c) => <option key={c} value={c}>{c} County</option>)}
              </select>
              <span className="text-sm text-muted">
                {(() => { const j = jurisdictionForCounty(county); return j
                  ? `${departmentLabel(j.department)} controls here · ${j.federalDistrict}, 2nd Circuit`
                  : "Department unknown — verify"; })()}
              </span>
            </div>
            <p className="mt-2 text-xs leading-normal text-subtle">
              Authorities below are tagged for this county: NY Court of Appeals, U.S. Supreme Court
              and your home Appellate Division department are controlling; sister departments and
              trial courts are persuasive only, never presented as controlling. If your department
              has no case on point, that gap is flagged and sister-department cases are shown as
              persuasive.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Input aria-label="Search case law" value={caselawQuery}
                onChange={(e) => setCaselawQuery(e.target.value)}
                placeholder="Search case law — e.g. CPL 245 certificate of compliance"
                className="min-w-64 flex-1" />
              <Button className="min-h-11" disabled={caselawBusy || !caselawQuery.trim()}
                onClick={async () => {
                  setCaselawBusy(true); setError(null);
                  try { setCaselawResult(await searchCaselaw({ data: { query: caselawQuery } })); }
                  catch (e) { setError(e instanceof Error ? e.message : "Case-law search failed."); }
                  finally { setCaselawBusy(false); }
                }}>
                Search public sources
              </Button>
            </div>
            {sourceStatus && (
              <p className="mt-2 text-xs leading-normal text-subtle">
                Sources: {sourceStatus.sources.map((src) =>
                  `${src.label}${src.needsKey ? (src.configured ? " (key set)" : " (needs free key)") : " (keyless)"}`).join(" · ")}
              </p>
            )}
            {caselawResult && (
              <div className="mt-3 text-sm">
                <p className="text-muted">{caselawResult.note}</p>
                {caselawResult.courtListener.error && (
                  <p className="mt-1 text-xs text-warn">{caselawResult.courtListener.error}</p>
                )}
                <ul className="mt-2 flex flex-col gap-1">
                  {caselawResult.courtListener.results.map((r, i) => (
                    <li key={i} className="text-xs leading-normal text-muted">
                      <a className="text-accent underline" href={r.url} target="_blank" rel="noreferrer">
                        {r.caseName}
                      </a>{" "}{r.citations.join(", ")} · {r.court} · {r.dateFiled ?? ""}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                  {caselawResult.links.map((l) => (
                    <a key={l.id} className="text-accent underline" href={l.url}
                      target="_blank" rel="noreferrer">{l.label}</a>
                  ))}
                </p>
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Input aria-label="Citation to check treatment" value={treatmentCitation}
                onChange={(e) => setTreatmentCitation(e.target.value)}
                placeholder="Check a citation — e.g. People v De Bour, 40 NY2d 210"
                className="min-w-64 flex-1" />
              <Button variant="ghost" className="min-h-11" disabled={caselawBusy || !treatmentCitation.trim()}
                onClick={async () => {
                  setCaselawBusy(true); setError(null);
                  try { setTreatment(await checkTreatment({ data: { citation: treatmentCitation } })); }
                  catch (e) { setError(e instanceof Error ? e.message : "Treatment check failed."); }
                  finally { setCaselawBusy(false); }
                }}>
                Check later history
              </Button>
            </div>
            <p className="mt-1 text-xs text-subtle">{CASELAW_TREATMENT_LABEL}.</p>
            {treatment && (
              <div className="mt-3 rounded-lg border border-border bg-elevated p-3 text-sm">
                <p className={treatment.status === "negative" ? "text-danger"
                  : treatment.status === "caution" ? "text-warn" : "text-fg"}>
                  {treatment.statusLabel}
                </p>
                {treatment.redFlags.map((f) => (
                  <p key={f} className="mt-1 text-xs text-danger">⚠ {f}</p>
                ))}
                {treatment.error && <p className="mt-1 text-xs text-warn">{treatment.error}</p>}
                <p className="mt-1 text-xs text-subtle">
                  {treatment.citingCount} citing case(s) checked
                  {treatment.retrievedAt ? ` · retrieved ${new Date(treatment.retrievedAt).toLocaleString()}` : ""}
                  {" "}· {treatment.note}
                </p>
                {treatment.graph && (
                  <p className="mt-1 text-xs text-subtle">
                    Stored citing graph: {treatment.graph.total} edge(s)
                    {Object.entries(treatment.graph.counts).map(([signal, n]) => ` · ${signal} ×${n}`).join("")}
                    {treatment.graph.lastCheckedAt
                      ? ` · last checked ${new Date(treatment.graph.lastCheckedAt).toLocaleString()}`
                      : ""}
                    {" "}· {treatment.graph.label}.
                  </p>
                )}
                {treatment.graph && treatment.graph.total > 0 && (
                  <p className="mt-1 text-xs text-subtle">
                    Depth-2 (cases citing those citing cases, stored checks only):{" "}
                    {treatment.graph.depth2.total} edge(s) across{" "}
                    {treatment.graph.depth2.parentsChecked}/{treatment.graph.depth2.parentsTotal}{" "}
                    citing case(s) themselves checked
                    {Object.entries(treatment.graph.depth2.counts).map(([signal, n]) => ` · ${signal} ×${n}`).join("")}
                    {treatment.graph.depth2.truncated ? " · list truncated" : ""}
                    {" "}· {treatment.graph.depth2.label}.
                  </p>
                )}
                <ul className="mt-2 flex flex-col gap-1">
                  {treatment.timeline.map((t, i) => (
                    <li key={i} className="text-xs leading-normal text-muted">
                      <span className="font-mono text-accent">{t.dateFiled ?? "undated"}</span>{" "}
                      <a className="text-accent underline" href={t.url} target="_blank" rel="noreferrer">
                        {t.caseName}
                      </a>{" "}· {t.court} · <strong className="text-fg">{t.signal}</strong>
                      {t.matchedPhrase ? ` (“${t.matchedPhrase}”)` : ""}
                      {t.contextSource === "full-text" ? " · full citing-opinion text" : " · snippet"}
                      {t.contextExcerpt && (
                        <span className="mt-0.5 block text-subtle">“{t.contextExcerpt}”</span>
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                  {treatment.evidenceLinks.map((l) => (
                    <a key={l.id} className="text-accent underline" href={l.url}
                      target="_blank" rel="noreferrer">{l.label}</a>
                  ))}
                </p>
              </div>
            )}
          </article>

          {detail && detail.files.some((f) => f.docClass === "motion" && detail.texts[f.id]) && (
            <article className="rounded-xl border border-border bg-surface p-5">
              <h2 className="font-display text-lg">Motion scan</h2>
              <p className="mt-1 text-sm leading-normal text-muted">
                Citation extraction, verified-bank matching, unfinished markers, and section
                checks for each motion/brief. Not Shepard&apos;s/KeyCite; verify every authority.
              </p>
              <ul className="mt-3 flex flex-col gap-3">
                {detail.files.filter((f) => f.docClass === "motion" && detail.texts[f.id]).map((f) => {
                  const scan = checkBrief(detail.texts[f.id].content);
                  return (
                    <li key={f.id} className="rounded-lg border border-border bg-elevated p-3">
                      <p className="text-sm text-fg">{f.name}</p>
                      <p className="mt-1 font-mono text-xs text-subtle">
                        {scan.summary.total} unique citations · {scan.summary.inBank} in verified bank ·{" "}
                        {scan.summary.notInBank} verify live · {scan.unfinishedCount} unfinished ·{" "}
                        {scan.summary.adverseSignals} adverse-context signals
                      </p>
                      <p className="mt-2 text-xs text-muted">
                        Sections: {scan.sections.map((sec) => `${sec.present ? "✓" : "✗"} ${sec.name}`).join(" · ")}
                      </p>
                      {scan.warnings.map((w) => <p key={w} className="mt-1 text-xs text-warn">{w}</p>)}
                    </li>
                  );
                })}
              </ul>
            </article>
          )}

          {detail && (
            <article className="rounded-xl border border-border bg-surface p-5">
              <h2 className="font-display text-lg">Defenses &amp; discrepancies</h2>
              <p className="mt-1 text-sm leading-normal text-muted">
                Runs every ready file together: contradictions, timeline, missing records, and
                three-sided arguments (defense / prosecution / bench), Brady / CPL 245 / CPL 30.30 checks, defense leads (suppression, Miranda, identification, alibi,
                justification, entrapment, grand jury, Brady) — each with exact quotes and the
                controlling NY case law and statutes behind it. Leads for human verification,
                not legal advice.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button className="min-h-11" disabled={analyzing || !activeSetId}
                  onClick={() => void runAnalysis()}>
                  {analyzing ? "Analyzing…" : "Run analysis"}
                </Button>
                {analysis?.report && (
                  <Button variant="ghost" className="min-h-11" onClick={downloadReport}>
                    Download report (.md)
                  </Button>
                )}
              </div>
              {analysis && (
                <div className="mt-4">
                  <p className="text-xs leading-normal text-subtle">
                    {analysis.analyzedFiles} file(s) analyzed · {analysis.findings.length} finding(s) ·{" "}
                    {analysis.modelNote}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {["all", ...new Set(analysis.findings.map((f) => f.category))].map((c) => (
                      <button key={c} type="button" onClick={() => setCategoryFilter(c)}
                        className={cn("min-h-11 rounded-md border px-3 text-xs",
                          categoryFilter === c ? "border-accent text-accent" : "border-border text-muted")}>
                        {c.replace(/_/g, " ")}
                      </button>
                    ))}
                  </div>
                  <ul className="mt-3 flex flex-col gap-3">
                    {analysis.findings
                      .filter((f) => categoryFilter === "all" || f.category === categoryFilter)
                      .map((f) => (
                        <li key={f.id} className="rounded-lg border border-border bg-elevated p-3">
                          <p className="text-sm text-fg">{f.title}</p>
                          <p className="mt-1 text-xs text-subtle">
                            {f.category.replace(/_/g, " ")} · {f.strength.replace(/_/g, " ")} · {f.origin}
                          </p>
                          <p className="mt-2 text-sm leading-normal text-muted">{f.explanation}</p>
                          <ul className="mt-2 flex flex-col gap-1">
                            {f.sources.map((src, i) => (
                              <li key={i} className="text-xs leading-normal text-muted">
                                <span className="font-mono text-accent">{src.fileName} {src.locator}</span>{" "}
                                &ldquo;{src.quote}&rdquo;
                              </li>
                            ))}
                          </ul>
                          {f.verify.length > 0 && (
                            <p className="mt-2 text-xs leading-normal text-subtle">
                              Verify: {f.verify.join(" ")}
                            </p>
                          )}
                          {f.authorities.length > 0 && (
                            <ul className="mt-2 flex flex-col gap-1 border-t border-border pt-2">
                              {f.authorities.map((a) => (
                                <li key={a.citation} className="text-xs leading-normal text-muted">
                                  <strong className="text-fg">{a.citation}</strong>
                                  {a.court ? ` (${a.court}${a.year ? ` ${a.year}` : ""})` : ""} — {a.holding}{" "}
                                  <span className="text-subtle">
                                    [{a.weight}
                                    {a.verified && a.sourceUrl ? (
                                      <>; <a className="text-accent underline" href={a.sourceUrl} target="_blank" rel="noreferrer">verified source</a></>
                                    ) : "; UNVERIFIED LEAD — verify before citing"}]
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                  </ul>
                  {(analysis.checks ?? []).length > 0 && (
                    <div className="mt-4">
                      <h3 className="font-display text-base">Brady / CPL 245 / CPL 30.30 checks</h3>
                      <p className="mt-1 text-xs leading-normal text-subtle">
                        Signals quoted from the uploaded set. “No signal” means these files do not
                        speak to it — not proof of compliance or violation. Not legal advice.
                      </p>
                      <ul className="mt-2 flex flex-col gap-3">
                        {(analysis.checks ?? []).map((c) => (
                          <li key={c.id} className="rounded-lg border border-border bg-elevated p-3">
                            <p className="text-sm text-fg">{c.title}</p>
                            <p className="mt-1 text-xs text-subtle">{c.area.replace(/_/g, " ")} · {c.status.replace(/_/g, " ")}</p>
                            <p className="mt-2 text-sm leading-normal text-muted">{c.detail}</p>
                            <ul className="mt-2 flex flex-col gap-1">
                              {c.sources.map((src, i) => (
                                <li key={i} className="text-xs leading-normal text-muted">
                                  <span className="font-mono text-accent">{src.fileName} {src.locator}</span>{" "}
                                  &ldquo;{src.quote}&rdquo;
                                </li>
                              ))}
                            </ul>
                            {c.verify.length > 0 && (
                              <p className="mt-2 text-xs leading-normal text-subtle">Verify: {c.verify.join(" ")}</p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {(analysis.arguments ?? []).length > 0 && (
                    <div className="mt-4">
                      <h3 className="font-display text-base">Argument finder — every issue, three ways</h3>
                      <p className="mt-1 text-xs leading-normal text-subtle">
                        Same quoted sources argued for defense, prosecution, and a neutral bench.
                        Leads for human verification; authority treatment is not Shepard&rsquo;s/KeyCite.
                      </p>
                      <ul className="mt-2 flex flex-col gap-3">
                        {(analysis.arguments ?? []).map((a) => (
                          <li key={a.id} className="rounded-lg border border-border bg-elevated p-3">
                            <p className="text-sm text-fg">{a.issue}</p>
                            <p className="mt-1 text-xs text-subtle">{a.category.replace(/_/g, " ")} · {a.strength.replace(/_/g, " ")}</p>
                            <p className="mt-2 text-sm leading-normal text-muted"><strong className="text-fg">Defense:</strong> {a.defense}</p>
                            <p className="mt-1 text-sm leading-normal text-muted"><strong className="text-fg">Prosecution:</strong> {a.prosecution}</p>
                            <p className="mt-1 text-sm leading-normal text-muted"><strong className="text-fg">Bench:</strong> {a.bench}</p>
                            <ul className="mt-2 flex flex-col gap-1">
                              {a.sources.map((src, i) => (
                                <li key={i} className="text-xs leading-normal text-muted">
                                  <span className="font-mono text-accent">{src.fileName} {src.locator}</span>{" "}
                                  &ldquo;{src.quote}&rdquo;
                                </li>
                              ))}
                            </ul>
                            {a.authorities.length > 0 && (
                              <ul className="mt-2 flex flex-col gap-1 border-t border-border pt-2">
                                {a.authorities.map((auth) => (
                                  <li key={auth.citation} className="text-xs leading-normal text-muted">
                                    <strong className="text-fg">{auth.citation}</strong> — {auth.holding}{" "}
                                    <span className="text-subtle">[{auth.weight}
                                    {auth.verified && auth.sourceUrl ? (
                                      <>; <a className="text-accent underline" href={auth.sourceUrl} target="_blank" rel="noreferrer">verified source</a></>
                                    ) : "; UNVERIFIED LEAD"}]</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {analysis.timeline.length > 0 && (
                    <div className="mt-4">
                      <h3 className="font-display text-base">Timeline</h3>
                      <ul className="mt-2 flex flex-col gap-1">
                        {analysis.timeline.map((e, i) => (
                          <li key={i} className="text-xs leading-normal text-muted">
                            <span className="font-mono text-accent">{e.date}{e.time ? ` ${e.time}` : ""}</span>{" "}
                            {e.fileName} {e.locator} — &ldquo;{e.quote}&rdquo;
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </article>
          )}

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
              <p className="mt-4 text-xs leading-normal text-subtle">
                Minutes, discovery and transcripts are analyzed together above — defenses,
                discrepancies, controlling authority, timeline and report export.
              </p>
            </article>
          )}
        </div>
      </section>
    </div>
  );
}
