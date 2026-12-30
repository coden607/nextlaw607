import assert from "node:assert/strict";
import test from "node:test";
import { counselJson, counselProviders, normalizeFreeLlmApiEndpoint } from "./ai-provider.ts";

function okResponse(content: string): Response {
  return new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

test("normalizes FreeLLMAPI base URLs to the chat completions endpoint", () => {
  assert.equal(
    normalizeFreeLlmApiEndpoint("https://llm.example.com/v1"),
    "https://llm.example.com/v1/chat/completions",
  );
  assert.equal(
    normalizeFreeLlmApiEndpoint("https://llm.example.com/v1/"),
    "https://llm.example.com/v1/chat/completions",
  );
  assert.equal(
    normalizeFreeLlmApiEndpoint("https://llm.example.com"),
    "https://llm.example.com/v1/chat/completions",
  );
  assert.equal(
    normalizeFreeLlmApiEndpoint("https://llm.example.com/v1/chat/completions"),
    "https://llm.example.com/v1/chat/completions",
  );
  assert.throws(() => normalizeFreeLlmApiEndpoint("not a url"), /valid http\(s\) URL/);
  assert.throws(
    () => normalizeFreeLlmApiEndpoint("ftp://llm.example.com/v1"),
    /valid http\(s\) URL/,
  );
});

test("FreeLLMAPI is first only when key and base URL are both set", () => {
  const both = counselProviders({
    FREELLMAPI_API_KEY: "free-key",
    FREELLMAPI_BASE_URL: "https://llm.example.com/v1",
    XAI_API_KEY: "xai-key",
  });
  assert.deepEqual(
    both.map((p) => p.name),
    ["FreeLLMAPI", "xAI"],
  );
  assert.equal(both[0]?.model, "auto:smart");

  const keyOnly = counselProviders({ FREELLMAPI_API_KEY: "free-key", XAI_API_KEY: "xai-key" });
  assert.deepEqual(
    keyOnly.map((p) => p.name),
    ["xAI"],
  );

  const customModel = counselProviders({
    FREELLMAPI_API_KEY: "free-key",
    FREELLMAPI_BASE_URL: "https://llm.example.com/v1",
    FREELLMAPI_MODEL: "auto",
  });
  assert.equal(customModel[0]?.model, "auto");
});

test("counselJson calls FreeLLMAPI first with Bearer auth and configured model", async () => {
  const calls: { url: string; init?: RequestInit }[] = [];
  const text = await counselJson("system", "user", {
    env: {
      FREELLMAPI_API_KEY: "free-key",
      FREELLMAPI_BASE_URL: "https://llm.example.com/v1/",
      XAI_API_KEY: "xai-key",
    },
    fetchFn: async (url, init) => {
      calls.push({ url: String(url), init });
      return okResponse('{"ok":true}');
    },
  });
  assert.equal(text, '{"ok":true}');
  assert.equal(calls.length, 1);
  assert.equal(calls[0]?.url, "https://llm.example.com/v1/chat/completions");
  const headers = calls[0]?.init?.headers as Record<string, string>;
  assert.equal(headers.Authorization, "Bearer free-key");
  const body = JSON.parse(String(calls[0]?.init?.body)) as { model: string };
  assert.equal(body.model, "auto:smart");
});

test("counselJson falls back to xAI when FreeLLMAPI fails", async () => {
  const urls: string[] = [];
  const text = await counselJson("system", "user", {
    env: {
      FREELLMAPI_API_KEY: "free-key",
      FREELLMAPI_BASE_URL: "https://llm.example.com/v1",
      XAI_API_KEY: "xai-key",
    },
    fetchFn: async (url) => {
      urls.push(String(url));
      if (urls.length === 1) return new Response("down", { status: 503 });
      return okResponse("from xai");
    },
  });
  assert.equal(text, "from xai");
  assert.deepEqual(urls, [
    "https://llm.example.com/v1/chat/completions",
    "https://api.x.ai/v1/chat/completions",
  ]);
});

test("counselJson reports NO_AI unconfigured and honest error when all fail", async () => {
  await assert.rejects(() => counselJson("s", "u", { env: {} }), /NO_AI/);
  await assert.rejects(
    () =>
      counselJson("s", "u", {
        env: {
          FREELLMAPI_API_KEY: "free-key",
          FREELLMAPI_BASE_URL: "https://llm.example.com/v1",
        },
        fetchFn: async () => new Response("nope", { status: 401 }),
      }),
    /Counsel AI error: FreeLLMAPI API error 401/,
  );
});

test("direct provider keys incl numbered rotation are picked up in order", () => {
  const providers = counselProviders({
    OPENROUTER_KEY: "or-1",
    OPENROUTER_KEY_2: "or-2",
    CEREBRAS_KEY: "cb-1",
    GOOGLE_KEY: "g-1",
    XAI_API_KEY: "xai-1",
  });
  assert.deepEqual(
    providers.map((p) => p.name),
    ["OpenRouter", "OpenRouter", "Cerebras", "Google", "xAI"],
  );
  assert.equal(providers[0]?.endpoint, "https://openrouter.ai/api/v1/chat/completions");
});
