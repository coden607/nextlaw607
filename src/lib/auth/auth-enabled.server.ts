/**
 * Server-side auth flag.
 *
 * The shipped client build resolves `.grok/app-env.json`
 * (`VITE_AUTH_ENABLED=false`) through scripts/with-app-env.mjs, but that
 * wrapper only sets the variable for the build process — a deployed server
 * runtime (Vercel) does not inherit it. Treating "unset" as enabled made
 * production server functions demand a Better Auth session the client never
 * offered (and whose tables were never migrated), breaking Discovery upload.
 *
 * So: explicit runtime `VITE_AUTH_ENABLED=true` enables auth (the deployer
 * must also inject GROK_AUTH_*, BETTER_AUTH_URL/SECRET and DATABASE_URL);
 * anything else matches the shipped client default of auth off / dev user.
 * With DATABASE_URL set and auth off, requireUserId still fails closed.
 */
export function serverAuthEnabled(): boolean {
  return process.env.VITE_AUTH_ENABLED?.trim() === "true";
}
