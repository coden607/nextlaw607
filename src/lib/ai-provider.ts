export type CounselEnv = Record<string, string | undefined>;

export type CounselProvider = {
  name: "FreeLLMAPI" | "xAI";
  apiKey: string;
  endpoint: string;
  model: string;
};

type FetchLike = typeof fetch;

const DEFAULT_FREELLMAPI_MODEL = "auto:smart";
const XAI_ENDPOINT = "https://api.x.ai/v1/chat/completions";
const XAI_MODEL = "grok-4.5";

function clean(value: string | undefined): string {
  return value?.trim() ?? "";
}

/**
 * Normalize a FreeLLMAPI base URL to the OpenAI-compatible chat endpoint.
 * Accepts a host root, a `/v1` base, or a full `/chat/completions` URL.
 */
export function normalizeFreeLlmApiEndpoint(rawBaseUrl: string): string {
  const trimmed = rawBaseUrl.trim();
  if (!trimmed) throw new Error("FREELLMAPI_BASE_URL is empty");

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error("FREELLMAPI_BASE_URL must be a valid http(s) URL");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("FREELLMAPI_BASE_URL must be a valid http(s) URL");
  }

  url.search = "";
  url.hash = "";
  let path = url.pathname.replace(/\/+$/, "");
  if (path.endsWith("/chat/completions")) {
    path = path.slice(0, -"/chat/completions".length);
  }
  if (!path) path = "/v1";
  url.pathname = `${path}/chat/completions`;
  return url.toString();
}

/**
 * Provider priority: FreeLLMAPI (only when both key and base URL are set),
 * then xAI. No provider configured means the caller uses the offline path.
 */
export function counselProviders(env: CounselEnv): CounselProvider[] {
  const providers: CounselProvider[] = [];
  const freeLlmApiKey = clean(env.FREELLMAPI_API_KEY);
  const freeLlmBaseUrl = clean(env.FREELLMAPI_BASE_URL);
  if (freeLlmApiKey && freeLlmBaseUrl) {
    providers.push({
      name: "FreeLLMAPI",
      apiKey: freeLlmApiKey,
      endpoint: normalizeFreeLlmApiEndpoint(freeLlmBaseUrl),
      model: clean(env.FREELLMAPI_MODEL) || DEFAULT_FREELLMAPI_MODEL,
    });
  }

  const xaiApiKey = clean(env.XAI_API_KEY);
  if (xaiApiKey) {
    providers.push({
      name: "xAI",
      apiKey: xaiApiKey,
      endpoint: XAI_ENDPOINT,
      model: XAI_MODEL,
    });
  }
  return providers;
}

function messageContent(body: unknown): string {
  const choices = (body as { choices?: unknown })?.choices;
  if (!Array.isArray(choices)) return "";
  const content = (choices[0] as { message?: { content?: unknown } })?.message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) =>
        typeof part === "string"
          ? part
          : typeof (part as { text?: unknown })?.text === "string"
            ? (part as { text: string }).text
            : "",
      )
      .join("");
  }
  return "";
}

async function callProvider(
  provider: CounselProvider,
  system: string,
  user: string,
  fetchFn: FetchLike,
): Promise<string> {
  const res = await fetchFn(provider.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${provider.apiKey}`,
    },
    body: JSON.stringify({
      model: provider.model,
      temperature: 0.2,
      max_tokens: 3200,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `${provider.name} API error ${res.status}${detail ? ` ${detail.slice(0, 200)}` : ""}`,
    );
  }
  const text = messageContent(await res.json());
  if (!text.trim()) throw new Error(`${provider.name} API returned an empty response`);
  return text;
}

/**
 * Try each configured counsel provider in priority order. Throws `NO_AI`
 * when none is configured, or a combined honest error when all fail, so the
 * caller can fall back to the offline template path.
 */
export async function counselJson(
  system: string,
  user: string,
  options: { env?: CounselEnv; fetchFn?: FetchLike } = {},
): Promise<string> {
  const providers = counselProviders(options.env ?? process.env);
  if (providers.length === 0) throw new Error("NO_AI");

  const fetchFn = options.fetchFn ?? fetch;
  const failures: string[] = [];
  for (const provider of providers) {
    try {
      return await callProvider(provider, system, user, fetchFn);
    } catch (err) {
      failures.push(err instanceof Error ? err.message : `${provider.name} API error unknown`);
    }
  }
  throw new Error(`Counsel AI error: ${failures.join("; ")}`);
}
