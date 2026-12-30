/**
 * Authenticated RPC for saved searches + in-app new-opinion alerts.
 * Every function sits behind authMiddleware (401 signed out) and scopes by
 * the verified context.userId — see ./saved-searches.ts for the diff rules.
 *
 * A check re-runs the saved query against CourtListener newest-first,
 * server-side with the configured token. A failed/not-configured fetch
 * returns an honest error and records NOTHING — last_checked_at and the
 * seen set only move on a successful fetch, so "no new hits" is never
 * claimed from a failed check. No background job/email/push exists.
 */
import { createServerFn } from "@tanstack/react-start";
import { randomUUID } from "node:crypto";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { buildOpinionSearchUrl, type RawOpinionHit } from "./opinion-search";
import {
  createSavedSearch, deleteSavedSearch, getSavedSearch, listSavedSearches,
  recordSavedSearchCheck, SAVED_SEARCH_LABEL, type SavedSearchHit,
} from "./saved-searches";

/** One check per saved search per 30s — protects the shared CL quota. */
const CHECK_COOLDOWN_MS = 30_000;

const CL_NOT_CONFIGURED =
  "CourtListener opinion search is not configured yet: the API requires a free token — set COURTLISTENER_API_TOKEN in Vercel env (free token from https://www.courtlistener.com, never paste it in chat) and redeploy. The saved search was not checked and nothing was recorded.";

export const listMySavedSearches = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => ({
    label: SAVED_SEARCH_LABEL,
    savedSearches: await listSavedSearches(await getSql(), context.userId),
  }));

export const createMySavedSearch = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) =>
    createSavedSearch(await getSql(), context.userId, `svs_${randomUUID()}`, data));

export const deleteMySavedSearch = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string }) => input)
  .handler(async ({ context, data }) => ({
    deleted: await deleteSavedSearch(await getSql(), context.userId, data.id),
  }));

export const checkMySavedSearch = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const existing = await getSavedSearch(sql, context.userId, data.id);
    if (!existing) {
      return { ok: false as const, error: "Saved search not found on your account.", result: null };
    }
    if (existing.lastCheckedAt) {
      const elapsed = Date.now() - new Date(existing.lastCheckedAt).getTime();
      if (Number.isFinite(elapsed) && elapsed < CHECK_COOLDOWN_MS) {
        return {
          ok: false as const,
          error: "Just checked — wait a few seconds before checking this saved search again.",
          result: null,
        };
      }
    }
    const url = buildOpinionSearchUrl({
      q: existing.query,
      presetId: existing.presetId,
      orderBy: "dateFiled desc",
      pageSize: 20,
    });
    const headers: Record<string, string> = {
      Accept: "application/json",
      "User-Agent": "NextLaw607/1.0 (NY criminal research; educational)",
    };
    const token =
      process.env.COURTLISTENER_API_TOKEN?.trim() || process.env.COURTLISTENER_API_KEY?.trim();
    if (token) headers.Authorization = `Token ${token}`;
    let hits: SavedSearchHit[];
    try {
      const res = await fetch(url, { headers });
      if (!res.ok) {
        return {
          ok: false as const,
          error:
            res.status === 401 || res.status === 403
              ? `CourtListener ${res.status}. ${CL_NOT_CONFIGURED}`
              : `CourtListener ${res.status} — saved search not checked, nothing recorded. Try again later.`,
          result: null,
        };
      }
      const body = (await res.json()) as { results?: RawOpinionHit[] };
      hits = (body.results ?? []).map((r) => ({
        clusterId: Number(r.cluster_id),
        caseName: r.caseName ?? r.case_name ?? "Untitled",
        citations: Array.isArray(r.citation)
          ? r.citation.map(String)
          : r.citation ? [String(r.citation)] : [],
        court: r.court ?? "",
        dateFiled: r.dateFiled ?? r.date_filed ?? null,
        url: r.absolute_url
          ? r.absolute_url.startsWith("http")
            ? r.absolute_url
            : `https://www.courtlistener.com${r.absolute_url}`
          : "",
      }));
    } catch {
      return {
        ok: false as const,
        error: "Could not reach CourtListener — saved search not checked, nothing recorded.",
        result: null,
      };
    }
    const result = await recordSavedSearchCheck(sql, context.userId, data.id, hits);
    if (!result) {
      return { ok: false as const, error: "Saved search not found on your account.", result: null };
    }
    return { ok: true as const, error: "", result };
  });
