/**
 * Grok speech-to-text (server-only) — transcribes the audio track of audio
 * and video discovery files.
 *
 * Uses the provider the repo already has wired: xAI Grok STT
 * (POST https://api.x.ai/v1/stt, model grok-voice-transcribe-2.0), paid from
 * the same XAI_API_KEY the triad already uses. No new key, service or account.
 * Video containers (MP4/MOV) are accepted directly by the endpoint — no
 * ffmpeg step is needed.
 *
 * Honest degradation, never a faked transcript:
 *   - no XAI_API_KEY -> { ok: false, reason: "key-missing" } and the caller
 *     marks the file `transcription_unavailable` with a plain message.
 *   - any API failure -> { ok: false, reason: "request-failed", detail } and
 *     the caller marks the file `failed`.
 */
import type { DiscoverySegment } from "./types.ts";

export type TranscriptionResult =
  | {
      ok: true;
      text: string;
      segments: DiscoverySegment[];
      durationSeconds: number | null;
      language: string | null;
    }
  | {
      ok: false;
      reason: "key-missing" | "request-failed";
      detail: string;
    };

type GrokSttWord = {
  text: string;
  start: number;
  end: number;
  speaker?: string;
};

type GrokSttResponse = {
  text?: string;
  language?: string;
  duration?: number;
  words?: GrokSttWord[];
};

const STT_URL = "https://api.x.ai/v1/stt";
const STT_MODEL = "grok-voice-transcribe-2.0";
/** Words per transcript segment shown in the per-file view. */
const SEGMENT_MAX_WORDS = 40;
/** A pause this long starts a new segment even mid-sentence. */
const SEGMENT_GAP_SECONDS = 5;

/** Group word-level timestamps into readable segments. Pure — unit-testable. */
export function wordsToSegments(words: GrokSttWord[]): DiscoverySegment[] {
  const segments: DiscoverySegment[] = [];
  let current: GrokSttWord[] = [];
  const flush = () => {
    if (current.length === 0) return;
    segments.push({
      start: current[0].start,
      end: current[current.length - 1].end,
      page: null,
      text: current.map((w) => w.text).join(" "),
    });
    current = [];
  };
  for (const word of words) {
    if (
      current.length > 0 &&
      (current.length >= SEGMENT_MAX_WORDS ||
        word.start - current[current.length - 1].end > SEGMENT_GAP_SECONDS)
    ) {
      flush();
    }
    current.push(word);
  }
  flush();
  return segments;
}

export async function transcribeWithGrok(
  bytes: Buffer,
  filename: string,
  mimeType: string,
): Promise<TranscriptionResult> {
  const apiKey = process.env.XAI_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      reason: "key-missing",
      detail:
        "Transcription needs the xAI key (XAI_API_KEY), which is not " +
        "configured on this deployment. The file was kept, but no transcript " +
        "was produced — nothing was invented in its place.",
    };
  }

  const form = new FormData();
  form.append("model", STT_MODEL);
  // `language` is intentionally omitted: the endpoint auto-detects.
  // `format: true` asks for the word-level timestamps the per-file view uses.
  form.append("format", "true");
  // The file field MUST be last in the multipart body (endpoint requirement).
  form.append(
    "file",
    new Blob([new Uint8Array(bytes)], { type: mimeType || "application/octet-stream" }),
    filename,
  );

  let res: Response;
  try {
    res = await fetch(STT_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });
  } catch (err) {
    return {
      ok: false,
      reason: "request-failed",
      detail: `Could not reach the transcription service: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    return {
      ok: false,
      reason: "request-failed",
      detail:
        `Transcription failed (${res.status}). ` +
        (body ? body.slice(0, 300) : "No further detail from the provider."),
    };
  }
  const data = (await res.json()) as GrokSttResponse;
  const text = (data.text ?? "").trim();
  if (!text) {
    return {
      ok: false,
      reason: "request-failed",
      detail: "The transcription service returned no text for this file.",
    };
  }
  const words = Array.isArray(data.words) ? data.words : [];
  return {
    ok: true,
    text,
    segments:
      words.length > 0 ? wordsToSegments(words) : [{ start: null, end: null, page: null, text }],
    durationSeconds: typeof data.duration === "number" ? data.duration : null,
    language: typeof data.language === "string" ? data.language : null,
  };
}
