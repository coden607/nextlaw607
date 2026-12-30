import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { extractDocumentText } from "@/lib/discovery/extract.server";
import {
  citingCases,
  fetchOpinionText,
  searchCourtListener,
} from "@/lib/discovery/caselaw.server";
import {
  cannotVerifyQuote,
  NO_ADVERSE_SIGNAL_LABEL,
  scanAdverseSignals,
  verifyQuoteAgainstSource,
  type QuoteVerification,
} from "@/lib/parity/quote-verify";


const MAX_BRIEF_BYTES = 20 * 1024 * 1024;

/** Extract a motion/brief file for Brief Check. Original bytes are not stored. */
export const extractBriefFile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { name: string; base64: string }) => input)
  .handler(async ({ data }) => {
    if (!/\.(pdf|docx|txt)$/i.test(data.name)) {
      throw new Error("Brief Check accepts PDF, DOCX, or TXT files.");
    }
    const bytes = Buffer.from(data.base64, "base64");
    if (!bytes.length) throw new Error("That file is empty.");
    if (bytes.length > MAX_BRIEF_BYTES) throw new Error("Brief Check file limit is 20 MB.");
    const extracted = await extractDocumentText(data.name, bytes);
    return { name: data.name, sizeBytes: bytes.length, text: extracted.content };
  });

export type BriefQuoteClaimInput = {
  cite: string;
  kind: string;
  pin: string | null;
  sourceUrl: string;
  bankTitle: string | null;
  quote: string;
};

const normCite = (s: string) => s.toLowerCase().replace(/[.\s§]+/g, " ").trim();
const isCourtListenerSearch = (url: string) => {
  try {
    const parsed = new URL(url);
    return parsed.hostname === "www.courtlistener.com" && !parsed.pathname.startsWith("/opinion/");
  } catch {
    return false;
  }
};

/**
 * Verify quoted language against fetched public source text and scan citing
 * snippets for adverse-treatment signals. Motion text is received only as
 * the quoted claims the user asked to verify and is not stored server-side.
 * No token / no fetched text is an honest cannot-verify, never a pass.
 */
export const verifyBriefQuotes = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { claims: BriefQuoteClaimInput[] }) => input)
  .handler(async ({ data }): Promise<{ results: QuoteVerification[]; notice: string }> => {
    const claims = (data.claims ?? []).slice(0, 25);
    const token = (process.env.COURTLISTENER_API_TOKEN?.trim() || process.env.COURTLISTENER_API_KEY?.trim()) || undefined;
    const results: QuoteVerification[] = [];

    for (const claim of claims) {
      let sourceUrl = claim.sourceUrl;
      let sourceText = "";
      let clusterId: number | null = null;
      let resolveError = "";

      try {
        if (claim.kind !== "statute" && isCourtListenerSearch(sourceUrl)) {
          if (!token) {
            resolveError =
              "Cannot verify yet: CourtListener API token is not configured (set COURTLISTENER_API_TOKEN in Vercel env, never in chat), so the authority could not be resolved to fetched opinion text. Silence is not a pass.";
          } else {
            const search = await searchCourtListener(claim.cite, { token, pageSize: 10 });
            const hit =
              search.results.find((r) =>
                r.citations.some((c) => normCite(c) === normCite(claim.cite)),
              ) ?? search.results[0];
            if (!hit) {
              resolveError = `Authority unresolved: CourtListener search returned no hit for ${claim.cite}. Quote was not guessed or passed.`;
            } else {
              sourceUrl = hit.url;
              clusterId = hit.clusterId;
              const page = await fetchOpinionText(sourceUrl);
              sourceText = page.linkOnly ? "" : page.text;
              if (sourceText.trim().length < 500) {
                resolveError =
                  "Cannot verify: fetched public opinion page yielded under 500 characters of text. Open the source and check the quote there.";
              }
            }
          }
        } else {
          const page = await fetchOpinionText(sourceUrl);
          sourceText = page.linkOnly ? "" : page.text;
          const opinionId = sourceUrl.match(/courtlistener\.com\/opinion\/(\d+)\//)?.[1];
          clusterId = opinionId ? Number(opinionId) : null;
          if (sourceText.trim().length < 500) {
            resolveError =
              page.note ??
              "Cannot verify: fetched public source yielded under 500 characters of text. Open the source and check the quote there.";
          }
        }
      } catch (error) {
        resolveError = `Cannot verify: ${error instanceof Error ? error.message : "source fetch failed."}`;
      }

      const base = sourceText.trim().length >= 500
        ? verifyQuoteAgainstSource({
            cite: claim.cite,
            quote: claim.quote,
            sourceText,
            sourceUrl,
            pin: claim.pin,
          })
        : cannotVerifyQuote({
            cite: claim.cite,
            quote: claim.quote,
            sourceUrl,
            pin: claim.pin,
            status: resolveError.startsWith("Authority unresolved") ? "unresolved" : "cannot-verify",
            reason: resolveError || "Cannot verify: no fetched source text.",
          });

      let adverseSignals: QuoteVerification["adverseSignals"] = [];
      let adverseStatus: QuoteVerification["adverseStatus"] = "cannot-check";
      let adverseReason =
        "Adverse-authority scan cannot check yet: a resolved CourtListener cluster and COURTLISTENER_API_TOKEN in Vercel env are required. No signal checked does not prove good law.";
      let citingUrl: string | null =
        clusterId && Number.isInteger(clusterId)
          ? `https://www.courtlistener.com/?q=${encodeURIComponent(`cites:(${clusterId})`)}`
          : `https://www.courtlistener.com/?q=${encodeURIComponent(claim.cite)}`;

      if (token && clusterId && Number.isInteger(clusterId) && clusterId > 0) {
        try {
          const citing = await citingCases(clusterId, { token, pageSize: 20 });
          citingUrl = citing.webUrl;
          adverseSignals = scanAdverseSignals(
            citing.results.map((r) => ({
              title: r.caseName,
              url: r.url,
              text: r.snippet,
            })),
          );
          adverseStatus = "checked";
          adverseReason = adverseSignals.length
            ? `${adverseSignals.length} treatment-unchecked adverse signal(s) in citing snippets — read each citing opinion; not Shepard's/KeyCite.`
            : NO_ADVERSE_SIGNAL_LABEL;
        } catch (error) {
          adverseReason = `Adverse-authority scan cannot check: ${error instanceof Error ? error.message : "citing-case fetch failed."} No signal checked does not prove good law.`;
        }
      }

      results.push({ ...base, adverseSignals, adverseStatus, adverseReason, citingUrl });
    }

    return {
      results,
      notice:
        "Quote verification compares quoted words to fetched public source text only. Adverse hits are treatment-unchecked signals, not Shepard's/KeyCite; no signal found does not prove good law.",
    };
  });
