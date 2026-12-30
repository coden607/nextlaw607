import { createFileRoute } from "@tanstack/react-router";

/**
 * Better Auth handler mount: /api/auth/* (sign-up, sign-in, session).
 * Server-only; the auth server module is imported lazily inside the
 * handlers so it never enters the client bundle.
 */
async function handle(request: Request): Promise<Response> {
  const { auth } = await import("@/lib/auth/server");
  return auth.handler(request);
}

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: async ({ request }) => handle(request),
      POST: async ({ request }) => handle(request),
    },
  },
});
