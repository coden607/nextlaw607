import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Disclaimer } from "@/components/disclaimer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import {
  checkBrief,
  searchCaseIndex,
  searchStatuteIndex,
  validateDocketAlertDraft,
} from "@/lib/parity/brief-check";
import { extractBriefFile, verifyBriefQuotes } from "@/lib/parity/brief-check-rpc";
import { reviewDocument } from "@/lib/parity/doc-review";
import { buildDocxFromReport, DOCX_MIME } from "@/lib/parity/docx-export";
import { buildPdfFromReport, PDF_MIME } from "@/lib/parity/pdf-export";
import type { QuoteVerification } from "@/lib/parity/quote-verify";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  createSavedAuthority, createServerTrail, deleteServerTrail, listServerTrails,
} from "@/lib/matters/rpc";
import {
  buildBriefCheckReport,
  buildTableOfAuthorities,
  makeTrailEntry,
  parseTrails,
  type ResearchTrailEntry,
} from "@/lib/parity/research-trail";

const TRAIL_KEY = "nextlaw607.brief-check-trails.v1";
function download(name: string, body: string | Uint8Array, type = "text/plain") {
  const blob = new Blob([body as BlobPart], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export const Route = createFileRoute("/brief-check")({ component: BriefCheckPage });

const SAMPLE =
  "NOTICE OF MOTION\nPoint I — CPL 245.20 discovery was incomplete. The court held “the prosecution may not use statements stemming from custodial interrogation of the defendant” (384 U.S. 436, at 441). TO BE VERIFIED exhibit date.\nCONCLUSION";

function BriefCheckPage() {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileBusy, setFileBusy] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  async function onFile(file: File | undefined) {
    if (!file) return;
    setFileBusy(true); setFileError(null);
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      for (let i = 0; i < buf.length; i += 0x8000) binary += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      const res = await extractBriefFile({ data: { name: file.name, base64: btoa(binary) } });
      setText(res.text); setFileName(`${res.name} (${Math.round(res.sizeBytes / 1024)} KB) — extracted, original not stored`);
    } catch (e) {
      setFileError(e instanceof Error ? e.message : "Could not extract that file.");
    } finally { setFileBusy(false); }
  }
  const [statuteQ, setStatuteQ] = useState("245 discovery");
  const [docket, setDocket] = useState({
    court: "",
    docketNumber: "",
    caption: "",
    frequency: "daily" as const,
  });
  const result = useMemo(() => checkBrief(text), [text]);
  const docReview = useMemo(() => reviewDocument(text), [text]);
  const [quoteResults, setQuoteResults] = useState<QuoteVerification[]>([]);
  const [quoteBusy, setQuoteBusy] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [quoteNotice, setQuoteNotice] = useState<string | null>(null);
  useEffect(() => {
    setQuoteResults([]);
    setQuoteError(null);
    setQuoteNotice(null);
  }, [text]);
  async function onVerifyQuotes() {
    setQuoteBusy(true);
    setQuoteError(null);
    try {
      const claims = result.citations.flatMap((c) =>
        c.quotes.map((q) => ({
          cite: c.cite,
          kind: c.kind,
          pin: c.pin,
          sourceUrl: c.sourceUrl,
          bankTitle: c.bankTitle,
          quote: q.quote,
        })),
      );
      const res = await verifyBriefQuotes({ data: { claims } });
      setQuoteResults(res.results);
      setQuoteNotice(res.notice);
    } catch (e) {
      setQuoteError(e instanceof Error ? e.message : "Quote verification failed.");
    } finally {
      setQuoteBusy(false);
    }
  }
  const { user } = useCurrentUserState();
  const signedIn = Boolean(user && !user.isDevFallback);
  const [trails, setTrails] = useState<ResearchTrailEntry[]>([]);
  const [trailSource, setTrailSource] = useState<"account" | "device">("device");
  const [trailNotice, setTrailNotice] = useState<string | null>(null);
  useEffect(() => {
    if (signedIn) {
      void listServerTrails().then((rows) => {
        setTrailSource("account");
        setTrails(rows.map((r) => ({
          id: r.id, savedAt: r.createdAt, label: r.label,
          summary: r.summary as ResearchTrailEntry["summary"],
          unfinishedCount: r.unfinishedCount,
          sections: r.sections as ResearchTrailEntry["sections"],
          citations: r.citations,
        })));
      }).catch(() => {
        setTrailSource("device");
        setTrails(parseTrails(window.localStorage.getItem(TRAIL_KEY)));
      });
    } else {
      setTrailSource("device");
      setTrails(parseTrails(window.localStorage.getItem(TRAIL_KEY)));
    }
  }, [signedIn]);
  async function saveTrail() {
    const entry = makeTrailEntry(result, fileName ?? "Pasted motion scan");
    if (signedIn) {
      try {
        const saved = await createServerTrail({ data: {
          label: entry.label, summary: entry.summary,
          unfinishedCount: entry.unfinishedCount, sections: entry.sections,
          citations: entry.citations,
        } });
        setTrailSource("account");
        setTrails([{ ...entry, id: saved.id, savedAt: saved.createdAt }, ...trails].slice(0, 50));
        setTrailNotice("Saved to your account research trail (scan metadata only, no motion text).");
        return;
      } catch (e) {
        setTrailNotice(e instanceof Error ? e.message : "Account save failed; saved on this device instead.");
      }
    }
    const next = [entry, ...trails].slice(0, 50);
    setTrails(next);
    window.localStorage.setItem(TRAIL_KEY, JSON.stringify(next));
    if (!signedIn) setTrailNotice("Saved on this device only. Sign in to save trails to your account.");
  }
  async function deleteTrail(id: string) {
    if (trailSource === "account") {
      await deleteServerTrail({ data: { id } }).catch(() => undefined);
    }
    const next = trails.filter((t) => t.id !== id);
    setTrails(next);
    if (trailSource === "device") window.localStorage.setItem(TRAIL_KEY, JSON.stringify(next));
  }
  const statutes = useMemo(() => searchStatuteIndex(statuteQ), [statuteQ]);
  const cases = useMemo(() => searchCaseIndex(statuteQ), [statuteQ]);
  const docketCheck = useMemo(() => validateDocketAlertDraft(docket), [docket]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pb-20">
      <header>
        <Badge>Brief check · citation graph · statute index</Badge>
        <h1 className="mt-3 font-display text-3xl tracking-tight">
          Check a motion before you file it
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-normal text-muted">
          Upload a PDF/DOCX/TXT motion or brief, or paste its text. NextLaw extracts citations, matches them against its
          verified bank with source links, flags unfinished markers and adverse language in your own
          context, and graphs what cites what. This is not Shepard&apos;s or KeyCite and does not
          prove good law — verify every authority in the official source. Not legal advice.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" className="hidden"
          aria-label="Upload motion or brief file"
          onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
        <Button className="min-h-11" disabled={fileBusy} onClick={() => fileRef.current?.click()}>
          {fileBusy ? "Extracting…" : "Upload motion / brief (PDF, DOCX, TXT)"}
        </Button>
        <Button variant="ghost" className="min-h-11" onClick={() => { setText(SAMPLE); setFileName("SAMPLE text — not your motion"); }}>
          Load labeled sample
        </Button>
        {fileName ? <span className="text-xs text-muted">{fileName}</span> : null}
      </div>
      {fileError ? <p role="alert" className="text-sm text-danger">{fileError}</p> : null}
      {!text.trim() ? <p className="text-sm text-muted">No motion loaded yet — results below appear only for text you upload or paste.</p> : null}
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        aria-label="Motion or brief text"
      />
      <p className="font-mono text-xs text-subtle">
        {result.summary.total} unique citations · {result.summary.inBank} in verified bank ·{" "}
        {result.summary.notInBank} verify live · {result.unfinishedCount} unfinished ·{" "}
        {result.summary.adverseSignals} adverse-context signals · {result.summary.withPin} with pin cite · {result.summary.shortForm} short-form · {result.summary.quoteClaims} quote claim(s)
      </p>
      {text.trim() ? <p className="text-xs text-muted">Sections: {result.sections.map((sec) => `${sec.present ? "✓" : "✗"} ${sec.name}`).join(" · ")}</p> : null}
      {text.trim() ? (
        <div className="flex flex-wrap gap-2">
          <Button className="min-h-11" onClick={() => download("table-of-authorities.txt", buildTableOfAuthorities(result))}>
            Download table of authorities (.txt)
          </Button>
          <Button className="min-h-11" onClick={() => download("brief-check-report.txt", buildBriefCheckReport(result, fileName ?? "Pasted motion", quoteResults), "text/plain")}>
            Download report (.txt)
          </Button>
          <Button className="min-h-11" onClick={() => download("brief-check-report.md", buildBriefCheckReport(result, fileName ?? "Pasted motion", quoteResults), "text/markdown")}>
            Download report (.md)
          </Button>
          <Button className="min-h-11" onClick={() => download("brief-check-report.docx", buildDocxFromReport(buildBriefCheckReport(result, fileName ?? "Pasted motion", quoteResults)), DOCX_MIME)}>
            Download report (.docx)
          </Button>
          <Button className="min-h-11" onClick={() => download("brief-check-report.pdf", buildPdfFromReport(buildBriefCheckReport(result, fileName ?? "Pasted motion", quoteResults)), PDF_MIME)}>
            Download report (.pdf)
          </Button>
          <Button className="min-h-11" disabled={quoteBusy || !result.summary.quoteClaims} onClick={() => void onVerifyQuotes()}>
            {quoteBusy ? "Verifying quotes…" : `Verify quotes & adverse signals (${result.summary.quoteClaims})`}
          </Button>
          <Button variant="ghost" className="min-h-11" onClick={() => void saveTrail()}>
            Save scan to research trail ({signedIn ? "your account" : "this device only"}, no motion text)
          </Button>
        </div>
      ) : null}
      {trailNotice ? <p className="text-sm text-muted">{trailNotice}</p> : null}
      {quoteError ? <p role="alert" className="text-sm text-danger">{quoteError}</p> : null}
      {quoteNotice ? <p className="text-sm text-muted">{quoteNotice}</p> : null}
      {quoteResults.length ? (
        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="font-display text-xl">Quote verification</h2>
          <p className="mt-1 text-sm text-muted">
            Exact / altered / near / not-found against fetched public source text. Not-found may mean
            fabricated, misquoted, or wrong authority. Adverse hits are treatment-unchecked signals —
            not Shepard&apos;s/KeyCite; no signal found does not prove good law.
          </p>
          <ul className="mt-4 grid gap-3">
            {quoteResults.map((q, i) => (
              <li key={`${q.cite}-${i}`} className="rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display">{q.cite}</span>
                  <Badge>{q.status}</Badge>
                  <Badge>{q.pinStatus}</Badge>
                  <Badge>adverse: {q.adverseStatus}</Badge>
                  {q.similarity !== null ? <Badge>similarity {q.similarity}</Badge> : null}
                </div>
                <p className="mt-2 text-sm">“{q.quote}”</p>
                <p className="mt-2 text-sm text-muted">{q.reason}</p>
                {q.matchedPassage ? <p className="mt-2 text-sm">Matched: “{q.matchedPassage}”</p> : null}
                {q.diff ? (
                  <p className="mt-2 text-xs text-muted">
                    Diff — only in quote: {q.diff.onlyInQuote.join(", ") || "none"} · only in source:{" "}
                    {q.diff.onlyInSource.join(", ") || "none"}
                  </p>
                ) : null}
                <p className="mt-2 text-xs text-muted">Pin: {q.pin ?? "none"} — {q.pinReason}</p>
                <p className="mt-2 text-xs text-muted">{q.adverseReason}</p>
                {q.adverseSignals.map((signal, j) => (
                  <p key={j} className="mt-2 text-xs text-warn">
                    {signal.term} ({signal.label}) in{" "}
                    <a href={signal.sourceUrl} target="_blank" rel="noreferrer" className="text-accent">
                      {signal.sourceTitle}
                    </a>
                    : …{signal.context}…
                  </p>
                ))}
                <div className="mt-3 flex flex-wrap gap-3 text-xs">
                  <a href={q.sourceUrl} target="_blank" rel="noreferrer" className="text-accent">Source</a>
                  {q.citingUrl ? (
                    <a href={q.citingUrl} target="_blank" rel="noreferrer" className="text-accent">
                      Citing cases (treatment-unchecked)
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {text.trim() ? (
        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="font-display text-xl">Document deep review</h2>
          <p className="mt-1 text-sm text-muted">Key terms, obligations, money/dates, and red-flag clauses from your own text. Signals only — not legal advice; no flag found does not prove a clause is safe.</p>
          <p className="mt-3 text-sm">Defined terms: {docReview.definedTerms.join(", ") || "none found"}</p>
          <p className="mt-2 text-sm">Money: {docReview.money.join(", ") || "none"} · Dates: {docReview.dates.join(", ") || "none"}</p>
          <h3 className="mt-4 font-display">Obligations ({docReview.obligations.length})</h3>
          <ul className="mt-2 grid gap-1 text-sm text-muted">{docReview.obligations.map((o, i) => <li key={i}>• {o}</li>)}</ul>
          <h3 className="mt-4 font-display">Red flags ({docReview.redFlags.length})</h3>
          <ul className="mt-2 grid gap-1 text-sm">{docReview.redFlags.map((f) => <li key={f.term} className="text-warn">{f.term}: {f.context}</li>)}</ul>
        </section>
      ) : null}
      {trails.length ? (
        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="font-display text-xl">Research trail ({trailSource === "account" ? "your account" : "this device only"})</h2>
          <p className="mt-1 text-sm text-muted">Saved scan metadata only — motion text is never stored here.</p>
          <ul className="mt-3 grid gap-2">
            {trails.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3 text-sm">
                <span>{new Date(t.savedAt).toLocaleString()} — {t.label}</span>
                <span className="text-muted">{t.summary.total} citations · {t.summary.notInBank} verify live · {t.unfinishedCount} unfinished</span>
                <Button variant="ghost" className="min-h-11" onClick={() => void deleteTrail(t.id)}>Delete</Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {result.warnings.map((w) => (
        <p key={w} className="text-sm text-warn">
          {w}
        </p>
      ))}

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-display text-xl">Citations</h2>
        <ul className="mt-4 grid gap-3">
          {result.citations.map((c) => (
            <li key={c.cite} className="rounded-lg border border-border p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display">{c.cite}</span>
                <Badge>
                  {c.status === "in-verified-bank" ? "In verified bank" : "Verify live"}
                </Badge>
                <Badge>
                  Treatment in brief: {c.treatmentInBrief} ({c.treatmentConfidence})
                </Badge>
                {c.occurrences > 1 ? <Badge>×{c.occurrences}</Badge> : null}
                  {c.pin ? <Badge>pin {c.pin}</Badge> : null}
                  {c.form !== "full" ? <Badge>{c.form}-form</Badge> : null}
                  {c.quotes.length ? <Badge>{c.quotes.length} quote claim(s)</Badge> : null}
              </div>
              {c.bankTitle ? <p className="mt-1 text-sm text-muted">{c.bankTitle}</p> : null}
              <p className="mt-2 text-xs leading-normal text-subtle">…{c.context}…</p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                <a href={c.sourceUrl} target="_blank" rel="noreferrer" className="text-accent">
                  Source
                </a>
                <Link to="/research" search={{ q: c.researchQuery }} className="text-accent">
                  Research this cite
                </Link>
                {signedIn ? (
                  <button type="button" className="text-accent"
                    onClick={() => void createSavedAuthority({ data: {
                      cite: c.bankTitle ?? c.cite, pin: c.pin, sourceUrl: c.sourceUrl,
                    } }).then(() => setTrailNotice(`Saved authority: ${c.bankTitle ?? c.cite}`))
                      .catch((e: unknown) => setTrailNotice(e instanceof Error ? e.message : "Save failed."))}>
                    Save authority
                  </button>
                ) : null}
              </div>
            </li>
          ))}
          {!result.citations.length ? (
            <li className="text-sm text-muted">No citations extracted yet.</li>
          ) : null}
        </ul>
        <h3 className="mt-6 font-display text-lg">Citation graph</h3>
        <ul className="mt-2 grid gap-1 font-mono text-xs text-subtle">
          {result.graph.edges.map((e, i) => (
            <li key={i}>
              {e.from} —{e.relation}→ {e.to}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-display text-xl">Statute &amp; case index (verified bank)</h2>
        <p className="mt-1 text-sm text-muted">
          Ranked search over NextLaw&apos;s bank — not full NY law. Official links on every hit.
        </p>
        <Input
          value={statuteQ}
          onChange={(e) => setStatuteQ(e.target.value)}
          className="mt-3"
          aria-label="Statute index query"
        />
        <ul className="mt-4 grid gap-2 md:grid-cols-2">
          {statutes.map((s) => (
            <li key={s.id} className="rounded-lg border border-border p-3 text-sm">
              <a href={s.officialUrl} target="_blank" rel="noreferrer" className="text-accent">
                {s.chapter} § {s.section}
              </a>
              <span className="text-muted"> — {s.title}</span>
            </li>
          ))}
          {cases.map((c) => (
            <li key={c.id} className="rounded-lg border border-border p-3 text-sm">
              <a href={c.officialUrl} target="_blank" rel="noreferrer" className="text-accent">
                {c.bluebook}
              </a>
              <span className="text-muted">
                {" "}
                — {c.court} {c.year}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-display text-xl">Docket alert draft (scaffold)</h2>
        <p className="mt-1 text-sm text-warn">{docketCheck.notice}</p>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <Input
            placeholder="Court"
            value={docket.court}
            onChange={(e) => setDocket({ ...docket, court: e.target.value })}
            aria-label="Court"
          />
          <Input
            placeholder="Docket / index no."
            value={docket.docketNumber}
            onChange={(e) => setDocket({ ...docket, docketNumber: e.target.value })}
            aria-label="Docket number"
          />
          <Input
            placeholder="Caption"
            value={docket.caption}
            onChange={(e) => setDocket({ ...docket, caption: e.target.value })}
            aria-label="Caption"
          />
        </div>
        {docketCheck.errors.map((e) => (
          <p key={e} className="mt-2 text-sm text-muted">
            {e}
          </p>
        ))}
        <Button
          className="mt-3"
          disabled={!docketCheck.ok}
          onClick={() => {
            const blob = new Blob([JSON.stringify(docket, null, 2)], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "nextlaw-docket-alert-draft.json";
            a.click();
            URL.revokeObjectURL(a.href);
          }}
        >
          Export alert draft JSON
        </Button>
      </section>
      <Disclaimer />
    </div>
  );
}
