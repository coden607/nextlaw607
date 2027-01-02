import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Disclaimer } from "@/components/disclaimer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { diffStatuteSnapshots, fetchNyLawTree, fetchNyStatute, fetchOpinionFullText, getStatuteCoverage, getStatuteSnapshot, ingestStatuteBatch, listStatuteSnapshots, nyStatuteReadiness, searchNyLaw, searchOpinions, searchStatuteSnapshots } from "@/lib/courtlistener";
import { filterToc, NY_CRIMINAL_LAWS, type LawSearchHit, type LawTree } from "@/lib/parity/ny-statutes";
import {
  CITING_CASES_LABEL,
  COURT_PRESETS,
  departmentLabel,
  findInOpinion,
  homeDepartmentRelation,
  ORDER_OPTIONS,
  presetById,
  type Department,
  type OpinionOrderingStatus,
  type OpinionSourceMetadata,
  type OpinionTextField,
} from "@/lib/parity/opinion-search";
import { searchBank } from "@/lib/parity/brief-check";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import type { SavedSearch } from "@/lib/parity/saved-searches";
import {
  checkMySavedSearch, createMySavedSearch, deleteMySavedSearch, listMySavedSearches,
} from "@/lib/parity/saved-searches-rpc";
import { getSlipFeed } from "@/lib/parity/slip-feed-rpc";
import type { SlipOpinion } from "@/lib/parity/slip-feed";
import { PUBLIC_LEGAL_SOURCES, PUBLIC_SOURCE_KIND_LABEL } from "@/lib/public-sources";
import type { ResearchHit } from "@/lib/types";

type ResearchSearch = { q?: string };

type SnapshotMetaUi = {
  id: string; lawId: string; section: string; title: string;
  activeDate: string | null; contentHash: string; sourceUrl: string;
  charCount: number; fetchedAt: string; lastSeenAt: string;
};

export const Route = createFileRoute("/research")({
  validateSearch: (s: Record<string, unknown>): ResearchSearch => ({
    q: typeof s.q === "string" ? s.q : undefined,
  }),
  component: Research,
});

function Research() {
  const { q: initial } = Route.useSearch();
  const [q, setQ] = useState(initial ?? "CPL 30.30 speedy trial");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hits, setHits] = useState<ResearchHit[]>([]);
  const [count, setCount] = useState<number | null>(null);
  const [paste, setPaste] = useState("");
  const [lawId, setLawId] = useState("CPL");
  const [section, setSection] = useState("30.30");
  const [statuteText, setStatuteText] = useState("");
  const [statuteErr, setStatuteErr] = useState<string | null>(null);
  const [statuteMeta, setStatuteMeta] = useState("");
  const [asOf, setAsOf] = useState("");
  const [tree, setTree] = useState<LawTree | null>(null);
  const [tocQ, setTocQ] = useState("");
  const [lawTerm, setLawTerm] = useState("");
  const [lawHits, setLawHits] = useState<LawSearchHit[]>([]);
  const [statuteReady, setStatuteReady] = useState<string | null>(null);
  const [presetId, setPresetId] = useState("ny-criminal");
  const [orderBy, setOrderBy] = useState("score desc");
  const [filedAfter, setFiledAfter] = useState("");
  const [filedBefore, setFiledBefore] = useState("");
  // Broome County is in the 3d Department; reader can change home dept.
  const [homeDept, setHomeDept] = useState<Department>(3);
  const [reader, setReader] = useState<{
    title: string;
    url: string;
    text: string;
    source: string;
    truncated: boolean;
    provenance: {
      opinions: Array<OpinionSourceMetadata & { textField: OpinionTextField }>;
      ordering: OpinionOrderingStatus;
    } | null;
  } | null>(null);
  const [readerBusy, setReaderBusy] = useState<string | null>(null);
  const [readerErr, setReaderErr] = useState<string | null>(null);
  const [findTerm, setFindTerm] = useState("");
  const [snapNote, setSnapNote] = useState("");
  const [snapshots, setSnapshots] = useState<SnapshotMetaUi[]>([]);
  const [snapQ, setSnapQ] = useState("");
  const [snapHits, setSnapHits] = useState<(SnapshotMetaUi & { score: number; snippet: string })[]>([]);
  const [diffPick, setDiffPick] = useState<string[]>([]);
  const [snapDiff, setSnapDiff] = useState<{ added: number; removed: number; unchanged: number; truncated: boolean; lines: { kind: string; text: string }[] } | null>(null);
  const [snapErr, setSnapErr] = useState<string | null>(null);
  const [coverage, setCoverage] = useState<{ lawId: string; tocSections: number; ingestedSections: number; snapshotVersions: number; coveragePct: number | null }[]>([]);
  const [ingestBusy, setIngestBusy] = useState(false);
  const [ingestNote, setIngestNote] = useState<string | null>(null);
  useEffect(() => {
    getStatuteCoverage().then((r) => { if (r.ok) setCoverage(r.coverage); }).catch(() => {});
  }, []);
  async function ingestBatch() {
    setIngestBusy(true); setIngestNote(null); setSnapErr(null);
    try {
      const res = await ingestStatuteBatch({ data: { lawId: lawId.trim().toUpperCase() } });
      if (res.coverage.length) setCoverage(res.coverage);
      if (!res.ok) { setSnapErr(res.error); return; }
      setIngestNote(`Ingested ${res.sections.join(", ") || "nothing"} — ${res.created} new version(s), ${res.refreshed} unchanged, ${res.failed} failed. Tap again for the next batch.`);
    } catch (e) {
      setSnapErr(e instanceof Error ? e.message : "Batch ingestion failed.");
    } finally {
      setIngestBusy(false);
    }
  }
  const { user } = useCurrentUserState();
  const signedIn = Boolean(user && !user.isDevFallback);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[] | null>(null);
  const [savedErr, setSavedErr] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [slip, setSlip] = useState<{
    dept: number; sourceUrl: string; indexMonth: string | null;
    latestDateDecided: string | null; latestDaysAgo: number | null;
    opinions: SlipOpinion[]; criminalCount: number; truncated: boolean;
    fetchedAt: string; cached: boolean;
    source: "official" | "courtlistener-fallback"; note: string;
  } | null>(null);
  const [slipDept, setSlipDept] = useState<Department>(3);
  const [slipErr, setSlipErr] = useState<string | null>(null);
  const [slipBusy, setSlipBusy] = useState(false);
  const [slipCriminalOnly, setSlipCriminalOnly] = useState(true);
  async function loadSlip(dept: Department) {
    setSlipDept(dept);
    setSlipBusy(true); setSlipErr(null);
    try {
      const res = await getSlipFeed({ data: { dept } });
      if (!res.ok) { setSlip(null); setSlipErr(res.error); return; }
      setSlip(res);
    } catch (e) {
      setSlipErr(e instanceof Error ? e.message : "Could not load the slip-opinion index.");
    } finally {
      setSlipBusy(false);
    }
  }
  useEffect(() => { void loadSlip(3); }, []);
  useEffect(() => {
    if (!signedIn) { setSavedSearches(null); return; }
    listMySavedSearches()
      .then((r) => setSavedSearches(r.savedSearches))
      .catch((e) => setSavedErr(e instanceof Error ? e.message : "Could not load saved searches."));
  }, [signedIn]);

  async function saveCurrentSearch() {
    setSavedErr(null); setSavedNotice(null);
    try {
      const created = await createMySavedSearch({ data: { query: q, presetId } });
      setSavedSearches((prev) => [created, ...(prev ?? [])]);
      setSavedNotice(`Saved "${created.label}". Tap Check now to set its baseline.`);
    } catch (e) {
      setSavedErr(e instanceof Error ? e.message : "Could not save this search.");
    }
  }

  async function checkSaved(id: string) {
    setSavedErr(null); setSavedNotice(null); setCheckingId(id);
    try {
      const res = await checkMySavedSearch({ data: { id } });
      if (!res.ok || !res.result) { setSavedErr(res.error); return; }
      const { savedSearch, baseline, newHits, checkedHits } = res.result;
      setSavedSearches((prev) => (prev ?? []).map((x) => (x.id === id ? savedSearch : x)));
      setSavedNotice(baseline
        ? `Baseline set from ${checkedHits} current hit(s) — future checks report only opinions not seen before.`
        : newHits.length
          ? `${newHits.length} new opinion(s) since your last check.`
          : "No new opinions since your last check (CourtListener coverage lags slip opinions).");
    } catch (e) {
      setSavedErr(e instanceof Error ? e.message : "Check failed.");
    } finally {
      setCheckingId(null);
    }
  }

  async function removeSaved(id: string) {
    setSavedErr(null);
    try {
      await deleteMySavedSearch({ data: { id } });
      setSavedSearches((prev) => (prev ?? []).filter((x) => x.id !== id));
    } catch (e) {
      setSavedErr(e instanceof Error ? e.message : "Delete failed.");
    }
  }
  useEffect(() => {
    nyStatuteReadiness().then((r) => setStatuteReady(r.hasKey ? null : r.nextStep)).catch(() => setStatuteReady(null));
  }, []);
  const toc = useMemo(() => (tree ? filterToc(tree.toc, tocQ) : []), [tree, tocQ]);

  const bank = useMemo(() => searchBank(q, 100), [q]);
  const [bankLaw, setBankLaw] = useState<string | null>(null);
  const [bankCourt, setBankCourt] = useState<string | null>(null);
  useEffect(() => { setBankLaw(null); setBankCourt(null); }, [q]);
  const bankStatutes = bank.statutes.filter((s) => !bankLaw || s.lawId === bankLaw).slice(0, 5);
  const bankCases = bank.cases.filter((c) => !bankCourt || c.court === bankCourt).slice(0, 5);
  const ingest = useMemo(() => parseIngest(paste), [paste]);

  async function runSearch(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await searchOpinions({
        data: {
          q,
          presetId,
          orderBy,
          filedAfter: filedAfter || undefined,
          filedBefore: filedBefore || undefined,
          pageSize: 12,
        },
      });
      setHits(res.hits);
      setCount(res.count);
      if (!res.ok) setError(res.error);
    } finally {
      setBusy(false);
    }
  }

  async function readOpinion(hit: ResearchHit) {
    setReaderBusy(hit.id);
    setReaderErr(null);
    try {
      const res = await fetchOpinionFullText({
        data: { clusterId: hit.clusterId ?? null, url: hit.url },
      });
      if (!res.ok) {
        setReader(null);
        setReaderErr(`${hit.caseName}: ${res.error}`);
        return;
      }
      setReader({
        title: hit.caseName,
        url: res.url,
        text: res.text,
        source: res.source,
        truncated: res.truncated,
        provenance: res.provenance,
      });
      setFindTerm("");
    } finally {
      setReaderBusy(null);
    }
  }

  const find = useMemo(
    () => (reader && findTerm.trim() ? findInOpinion(reader.text, findTerm) : null),
    [reader, findTerm],
  );

  async function pullStatute(sectionOverride?: string) {
    setStatuteErr(null);
    const normalizedLaw = lawId.trim().toUpperCase();
    const target = sectionOverride ?? section;
    if (sectionOverride) setSection(sectionOverride);
    const res = await fetchNyStatute({ data: { lawId: normalizedLaw, section: target, date: asOf || undefined } });
    if (!res.ok) {
      setStatuteErr(res.error);
      setStatuteText("");
      setStatuteMeta("");
      return;
    }
    setStatuteText(res.text + (res.truncated ? "\n\n[Truncated in app — open the official page for the full section.]" : ""));
    setSnapNote(res.snapshot
      ? res.snapshot.created
        ? "Saved as a new versioned snapshot of the official text (hash-deduped)."
        : "Identical official text already snapshotted — no duplicate version created."
      : "");
    setStatuteMeta(
      [res.title, res.activeDate ? `version active ${res.activeDate}` : "", asOf ? `as of ${asOf}` : "current",
       res.parents.length ? res.parents.map((x) => x.title || x.locationId).join(" › ") : ""].filter(Boolean).join(" · "),
    );
  }

  async function loadTree() {
    setStatuteErr(null);
    const res = await fetchNyLawTree({ data: { lawId: lawId.trim().toUpperCase(), date: asOf || undefined } });
    if (!res.ok || !res.tree) { setStatuteErr(res.error); setTree(null); return; }
    setTree(res.tree);
  }

  async function loadSnapshots() {
    setSnapErr(null);
    const res = await listStatuteSnapshots({ data: { lawId: lawId.trim().toUpperCase(), section } });
    setSnapshots(res.snapshots);
    setDiffPick([]);
    setSnapDiff(null);
    if (!res.ok) setSnapErr(res.error);
    else if (!res.snapshots.length) setSnapErr("No snapshots yet for this section — fetch the section above and the official text is snapshotted automatically.");
  }

  async function viewSnapshot(id: string) {
    const res = await getStatuteSnapshot({ data: { id } });
    if (!res.ok || !res.snapshot) { setSnapErr(res.error); return; }
    setStatuteText(res.snapshot.text);
    setStatuteMeta(`${res.snapshot.lawId} ${res.snapshot.section} snapshot · version active ${res.snapshot.activeDate ?? "unknown"} · fetched ${res.snapshot.fetchedAt.slice(0, 10)} · hash ${res.snapshot.contentHash.slice(0, 12)}…`);
  }

  async function searchSnapshotsUi() {
    setSnapErr(null);
    const res = await searchStatuteSnapshots({ data: { q: snapQ, lawId: lawId.trim().toUpperCase() } });
    setSnapHits(res.hits);
    if (!res.ok) setSnapErr(res.error);
    else if (!res.hits.length) setSnapErr("No stored snapshots match — the snapshot corpus only contains sections fetched so far.");
  }

  async function runDiff() {
    if (diffPick.length !== 2) return;
    const [a, b] = diffPick;
    const older = snapshots.find((x) => x.id === a);
    const newer = snapshots.find((x) => x.id === b);
    const [olderId, newerId] = older && newer && older.fetchedAt > newer.fetchedAt ? [b, a] : [a, b];
    const res = await diffStatuteSnapshots({ data: { olderId, newerId } });
    if (!res.ok || !res.diff) { setSnapErr(res.error); setSnapDiff(null); return; }
    setSnapDiff(res.diff);
  }

  async function searchLaw() {
    setStatuteErr(null);
    const res = await searchNyLaw({ data: { lawId: lawId.trim().toUpperCase(), term: lawTerm } });
    setLawHits(res.hits);
    if (!res.ok || res.error) setStatuteErr(res.error);
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pb-20">
      <header>
        <Badge>CourtListener v4 · NY Senate</Badge>
        <h1 className="mt-3 font-display text-3xl tracking-tight">Authority harvest</h1>
        <p className="mt-2 max-w-2xl text-sm leading-normal text-muted">
          Live opinions from the Free Law Project, official statute pages from
          nysenate.gov, and a verified internal bank the Critic is allowed to
          trust. Snippets are not a substitute for the full opinion.
        </p>
      </header>

      <form onSubmit={runSearch} className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 md:flex-row">
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="CPL 30.30, Article 245, Huntley, Mapp, Dunaway, sentencing…"
            aria-label="Research query"
          />
          <Button type="submit" disabled={busy} className="md:w-40">
            {busy ? "Searching…" : "Search opinions"}
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <Label htmlFor="court-preset">Courts</Label>
            <select
              id="court-preset"
              value={presetId}
              onChange={(e) => setPresetId(e.target.value)}
              className="mt-1 h-11 w-full rounded-md border border-border bg-elevated px-3 text-sm text-fg"
            >
              {COURT_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="order-by">Sort</Label>
            <select
              id="order-by"
              value={orderBy}
              onChange={(e) => setOrderBy(e.target.value)}
              className="mt-1 h-11 w-full rounded-md border border-border bg-elevated px-3 text-sm text-fg"
            >
              {ORDER_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="filed-after">Filed after</Label>
            <Input id="filed-after" type="date" className="mt-1" value={filedAfter}
              onChange={(e) => setFiledAfter(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="filed-before">Filed before</Label>
            <Input id="filed-before" type="date" className="mt-1" value={filedBefore}
              onChange={(e) => setFiledBefore(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="home-dept">Home department</Label>
            <select
              id="home-dept"
              value={homeDept}
              onChange={(e) => setHomeDept(Number(e.target.value) as Department)}
              className="mt-1 h-11 w-full rounded-md border border-border bg-elevated px-3 text-sm text-fg"
            >
              <option value={1}>1st Dept (NY/Bronx)</option>
              <option value={2}>2d Dept (Kings/Queens/LI/Hudson)</option>
              <option value={3}>3d Dept (Broome/Albany)</option>
              <option value={4}>4th Dept (Erie/Monroe/Onondaga)</option>
            </select>
          </div>
        </div>
      </form>
      {error ? <p role="alert" className="text-sm text-warn">{error}</p> : null}
      {count != null ? (
        <p className="font-mono text-xs text-subtle">
          {count.toLocaleString()} hits · {presetById(presetId).label}
          {filedAfter || filedBefore ? ` · filed ${filedAfter || "…"} to ${filedBefore || "…"}` : ""}
        </p>
      ) : null}

      <section className="rounded-xl border border-border bg-surface p-5" aria-label="Saved searches and new-opinion alerts">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl">Saved searches &amp; new-opinion alerts</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted">
              Save this query to your account, then tap Check now anytime to see
              opinions that appeared since your last check. In-app only: no
              background job, email, or push, and CourtListener lags slip
              opinions — no new hits is not proof nothing was decided. First
              check sets the baseline.
            </p>
          </div>
          {signedIn ? (
            <Button variant="secondary" onClick={() => void saveCurrentSearch()}>
              Save current search
            </Button>
          ) : (
            <a href="/login" className="text-sm text-accent underline-offset-4 hover:underline">
              Sign in to save searches
            </a>
          )}
        </div>
        {savedNotice ? <p className="mt-3 text-sm text-muted">{savedNotice}</p> : null}
        {savedErr ? <p role="alert" className="mt-3 text-sm text-warn">{savedErr}</p> : null}
        {signedIn ? (
          savedSearches === null ? (
            <p className="mt-3 text-sm text-muted">Loading saved searches…</p>
          ) : savedSearches.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No saved searches yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {savedSearches.map((s) => (
                <li key={s.id} className="rounded-lg border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-base">{s.label}</span>
                    <span className="flex gap-2">
                      <Button variant="secondary" disabled={checkingId === s.id}
                        onClick={() => void checkSaved(s.id)}>
                        {checkingId === s.id ? "Checking…" : "Check now"}
                      </Button>
                      <Button variant="secondary" onClick={() => void removeSaved(s.id)}>
                        Delete
                      </Button>
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-subtle">
                    {s.query} · {presetById(s.presetId).label} ·{" "}
                    {s.lastCheckedAt
                      ? `last checked ${new Date(s.lastCheckedAt).toLocaleString()} · ${s.lastNewCount} new at last check`
                      : "never checked — first check sets the baseline"}
                  </p>
                  {s.lastNew.length ? (
                    <ul className="mt-2 space-y-1 text-sm">
                      {s.lastNew.map((h) => (
                        <li key={h.clusterId}>
                          <a href={h.url} target="_blank" rel="noreferrer"
                            className="text-accent underline-offset-4 hover:underline">
                            {h.caseName}
                          </a>{" "}
                          <span className="text-subtle">
                            {h.citations.join(", ")}{h.dateFiled ? ` · filed ${h.dateFiled}` : ""} · {h.court}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ul>
          )
        ) : null}
      </section>

      <section className="rounded-xl border border-border bg-surface p-5" aria-label="NY slip opinions official index">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl">NY slip opinions — official index</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted">
              Freshest Appellate Division decisions straight from the Law
              Reporting Bureau current-month slip index — faster than
              CourtListener. Slip opinions are uncorrected and subject to
              revision before Official Reports publication. Current month
              only: absence here is not proof nothing was decided.
              &ldquo;Criminal signal&rdquo; is a caption/docket heuristic
              (People caption or indictment/SCI docket), not a subject
              classification — turn it off to see everything.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted" htmlFor="slip-dept">Department</label>
            <select id="slip-dept" className="rounded-md border border-border bg-surface px-2 py-1 text-sm"
              value={slipDept} disabled={slipBusy}
              onChange={(e) => void loadSlip(Number(e.target.value) as Department)}>
              <option value={1}>1st Dept</option>
              <option value={2}>2d Dept</option>
              <option value={3}>3d Dept (Broome)</option>
              <option value={4}>4th Dept</option>
            </select>
            <Button variant="secondary" disabled={slipBusy}
              onClick={() => void loadSlip(slipDept)}>
              {slipBusy ? "Loading…" : "Refresh"}
            </Button>
          </div>
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={slipCriminalOnly}
            onChange={(e) => setSlipCriminalOnly(e.target.checked)} />
          Criminal-signal only{slip ? ` (${slip.criminalCount} of ${slip.opinions.length} this month)` : ""}
        </label>
        {slipErr ? <p role="alert" className="mt-3 text-sm text-warn">{slipErr}</p> : null}
        {slip ? (
          <>
            {slip.note ? <p className="mt-3 text-sm text-warn">{slip.note}</p> : null}
            <p className="mt-3 font-mono text-xs text-subtle">
              {slip.source === "official"
                ? `${slip.indexMonth ?? "Current month"} official index`
                : "CourtListener fallback (lags slip opinions)"}{" "}
              · latest decided{" "}
              {slip.latestDateDecided ?? "unknown"}
              {slip.latestDaysAgo != null
                ? ` (${slip.latestDaysAgo === 0 ? "today" : `${slip.latestDaysAgo} day(s) ago`})`
                : ""}{" "}
              · fetched {new Date(slip.fetchedAt).toLocaleString()}
              {slip.cached ? " (cached up to 15 min)" : ""}
              {slip.truncated ? " · list truncated" : ""} ·{" "}
              <a href={slip.sourceUrl} target="_blank" rel="noreferrer"
                className="text-accent underline-offset-4 hover:underline">
                official index
              </a>
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {slip.opinions
                .filter((o) => !slipCriminalOnly || o.criminalSignal)
                .slice(0, 40)
                .map((o) => (
                  <li key={o.slipOp} className="flex flex-wrap items-baseline gap-x-2">
                    <a href={o.url} target="_blank" rel="noreferrer"
                      className="text-accent underline-offset-4 hover:underline">
                      {o.title}
                    </a>
                    <span className="text-subtle">
                      {o.slipOp}{o.dateDecided ? ` · ${o.dateDecided}` : ""}
                      {o.judge ? ` · ${o.judge}` : ""}
                      {o.criminalSignal ? ` · criminal signal: ${o.criminalSignalReason}` : ""}
                    </span>
                  </li>
                ))}
            </ul>
            {slip.opinions.filter((o) => !slipCriminalOnly || o.criminalSignal).length === 0 ? (
              <p className="mt-3 text-sm text-muted">
                No {slipCriminalOnly ? "criminal-signal " : ""}opinions in this
                month&rsquo;s index yet — that is not proof nothing was decided.
              </p>
            ) : null}
          </>
        ) : slipBusy ? (
          <p className="mt-3 text-sm text-muted">Loading official slip index…</p>
        ) : null}
      </section>

      <section className="rounded-xl border border-border bg-surface p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl">Public source desk</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted">
              Official court and statute links help people find the source. Self-help and
              secondary pages are orientation only; they never become verified authority.
            </p>
          </div>
          <Badge>Provenance required</Badge>
        </div>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {PUBLIC_LEGAL_SOURCES.map((source) => (
            <li key={source.id} className="rounded-lg border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-display text-base text-fg hover:text-accent"
                >
                  {source.name}
                </a>
                <Badge>{PUBLIC_SOURCE_KIND_LABEL[source.kind]}</Badge>
              </div>
              <p className="mt-2 text-sm leading-normal text-muted">{source.description}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                {source.searchUrl ? (
                  <a
                    href={source.searchUrl(q)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent underline-offset-4 hover:underline"
                  >
                    Search for current query
                  </a>
                ) : null}
                <span className="text-subtle">
                  {source.mayCite ? "Candidate source; verify full text" : "Do not cite as verified authority"}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-xl">Live opinions</h2>
          <ul className="mt-3 space-y-3">
            {hits.length === 0 ? (
              <li className="rounded-xl border border-border bg-surface p-4 text-sm text-muted">
                Run a search to pull CourtListener clusters. The API requires a
                free token (COURTLISTENER_API_TOKEN in Vercel env); without it
                search reports not-configured instead of inventing hits.
              </li>
            ) : (
              hits.map((h) => {
                const relation =
                  h.level === "ny-appellate-division"
                    ? homeDepartmentRelation(h.department ?? null, homeDept)
                    : null;
                return (
                  <li key={h.id} className="rounded-xl border border-border bg-surface p-4">
                    <a
                      href={h.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-display text-lg leading-snug text-fg hover:text-accent"
                    >
                      {h.caseName}
                    </a>
                    <p className="mt-1 font-mono text-[11px] text-muted">
                      {h.citations[0] ?? "Unreported"} · {h.court} · {h.dateFiled}
                      {h.citeCount ? ` · cited ${h.citeCount}` : ""}
                      {h.docketNumber ? ` · docket ${h.docketNumber}` : ""}
                      {h.status ? ` · ${h.status}` : ""}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {h.levelLabel ? <Badge>{h.levelLabel}</Badge> : null}
                      {h.level === "ny-appellate-division" ? (
                        <Badge tone={h.department ? "accent" : "warn"}>
                          {departmentLabel(h.department ?? null)}
                        </Badge>
                      ) : null}
                    </div>
                    {relation ? (
                      <p className="mt-2 text-xs leading-normal text-subtle">{relation.label}</p>
                    ) : null}
                    <p className="mt-2 text-sm leading-normal text-muted">{h.snippet}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={readerBusy === h.id}
                        onClick={() => void readOpinion(h)}
                      >
                        {readerBusy === h.id ? "Loading opinion…" : "Read full opinion"}
                      </Button>
                      {h.citingUrl ? (
                        <a
                          href={h.citingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-accent underline-offset-4 hover:underline"
                          title={CITING_CASES_LABEL}
                        >
                          Citing cases (treatment unchecked)
                        </a>
                      ) : null}
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl">Verified bank</h2>
          <p className="mt-1 text-xs leading-normal text-subtle">
            Ranked over the small verified bank only ({bank.statuteTotal} statute
            {bank.statuteTotal === 1 ? "" : "s"}, {bank.caseTotal} case
            {bank.caseTotal === 1 ? "" : "s"} match
            {bank.mode === "boolean" ? " your Boolean query" : ""}). Connectors work here:
            AND, OR, NOT, &quot;quoted phrase&quot;, -term, (parentheses). A miss means
            not in the bank, never that the law does not exist.
          </p>
          {bank.statuteFacets.length > 1 ? (
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Filter bank statutes by law">
              <Button type="button" size="sm" variant={bankLaw === null ? "primary" : "secondary"} onClick={() => setBankLaw(null)}>
                All laws
              </Button>
              {bank.statuteFacets.map((f) => (
                <Button key={f.lawId} type="button" size="sm" variant={bankLaw === f.lawId ? "primary" : "secondary"} onClick={() => setBankLaw(f.lawId)}>
                  {f.lawId} ({f.count})
                </Button>
              ))}
            </div>
          ) : null}
          {bank.caseFacets.length > 1 ? (
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Filter bank cases by court">
              <Button type="button" size="sm" variant={bankCourt === null ? "primary" : "secondary"} onClick={() => setBankCourt(null)}>
                All courts
              </Button>
              {bank.caseFacets.map((f) => (
                <Button key={f.court} type="button" size="sm" variant={bankCourt === f.court ? "primary" : "secondary"} onClick={() => setBankCourt(f.court)}>
                  {f.court} ({f.count})
                </Button>
              ))}
            </div>
          ) : null}
          <ul className="mt-3 space-y-3">
            {bankStatutes.map((s) => (
              <li key={s.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>
                    {s.lawId} § {s.section}
                  </Badge>
                  <span className="text-sm text-fg">{s.title}</span>
                </div>
                <p className="mt-2 text-sm leading-normal text-muted">{s.blackletter}</p>
                <a
                  className="mt-2 inline-block text-xs text-accent underline-offset-4 hover:underline"
                  href={s.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  nysenate.gov
                </a>
              </li>
            ))}
            {bankCases.map((c) => (
              <li key={c.id} className="rounded-xl border border-border bg-surface p-4">
                <p className="font-display text-base">{c.name}</p>
                <p className="font-mono text-[11px] text-muted">{c.bluebook}</p>
                <p className="mt-2 text-sm leading-normal text-muted">{c.holding}</p>
              </li>
            ))}
          </ul>
          {bankStatutes.length === 0 && bankCases.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              No verified-bank match for this query. That is a bank gap, not proof the
              authority does not exist — use the live search and statute explorer above.
            </p>
          ) : null}
        </section>
      </div>

      {readerErr ? (
        <p role="alert" className="rounded-xl border border-border bg-surface p-4 text-sm text-warn">
          {readerErr}
        </p>
      ) : null}
      {reader ? (
        <section className="rounded-xl border border-border bg-surface p-5" aria-label="Opinion reader">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl">{reader.title}</h2>
              <p className="mt-1 text-xs text-subtle">
                {reader.source} · {reader.text.length.toLocaleString()} characters
                {reader.truncated ? " · truncated in app — open the source for the rest" : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <a
                href={reader.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center rounded-sm border border-border bg-elevated px-3 text-sm text-fg hover:bg-surface"
              >
                Open on CourtListener
              </a>
              <Button type="button" size="sm" variant="ghost" onClick={() => setReader(null)}>
                Close reader
              </Button>
            </div>
          </div>
          {reader.provenance ? (
            <div className="mt-4 rounded-lg border border-border p-3" aria-label="Opinion source provenance">
              <p className="text-xs leading-normal text-muted">
                {reader.provenance.opinions.length} opinion source record(s) ·{" "}
                {reader.provenance.ordering === "ordered_by_key"
                  ? "ordered by CourtListener ordering_key"
                  : reader.provenance.ordering === "duplicate_ordering_keys"
                    ? "duplicate ordering keys — original API order retained"
                    : "ordering_key incomplete — original API order retained"}
              </p>
              <ul className="mt-2 space-y-2">
                {reader.provenance.opinions.map((opinion, index) => (
                  <li key={opinion.opinionId ?? `${opinion.clusterId}-${opinion.orderingKey}-${index}`} className="text-xs leading-normal text-subtle">
                    Opinion {opinion.opinionId ?? "ID unavailable"}
                    {opinion.opinionType ? ` · ${opinion.opinionType}` : ""}
                    {opinion.orderingKey ? ` · order ${opinion.orderingKey}` : " · order key unavailable"}
                    {opinion.mainVersionId
                      ? ` · version link → opinion ${opinion.mainVersionId}`
                      : " · main-version relationship not supplied"}
                    {opinion.extractedByOcr === true
                      ? " · OCR-derived"
                      : opinion.extractedByOcr === false
                        ? " · not flagged as OCR"
                        : " · OCR flag unavailable"}
                    {` · text field: ${opinion.textField}`}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-3 text-xs leading-normal text-subtle">
              Opinion version/source metadata was unavailable on this fallback text path; opinion identity and ordering remain unresolved.
            </p>
          )}
          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <Label htmlFor="find-in-opinion">Find in opinion</Label>
              <Input
                id="find-in-opinion"
                className="mt-1"
                value={findTerm}
                onChange={(e) => setFindTerm(e.target.value)}
                placeholder='e.g. "certificate of compliance" -supplemental'
              />
            </div>
            {find ? (
              <p className="text-sm text-muted">
                {find.count.toLocaleString()} match{find.count === 1 ? "" : "es"}
              </p>
            ) : null}
          </div>
          {find && find.contexts.length ? (
            <ul className="mt-3 grid gap-2">
              {find.contexts.map((context, i) => (
                <li key={i} className="rounded-lg border border-border p-3 text-sm text-muted">
                  {context}
                </li>
              ))}
            </ul>
          ) : null}
          <pre className="mt-4 max-h-[32rem] overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-muted">
            {reader.text}
          </pre>
          <p className="mt-3 text-xs leading-normal text-subtle">
            Full text is the public opinion as published by the Free Law Project — no
            headnotes or citator treatment. Verify pin cites against the official
            reporter before filing. {CITING_CASES_LABEL}.
          </p>
        </section>
      ) : null}

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-display text-xl">NY statute explorer — Penal / CPL / CPLR</h2>
        <p className="mt-1 text-sm text-muted">
          Official full text, table of contents, in-law search, and as-of-date versions from NY Senate
          Open Legislation. Clean-room public law only — no Lexis/Westlaw annotations. Verify the
          active date before relying on wording.
        </p>
        {statuteReady ? <p role="alert" className="mt-3 text-sm text-warn">{statuteReady}</p> : null}
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose law">
          {NY_CRIMINAL_LAWS.map((law) => (
            <Button key={law.lawId} className="min-h-11" variant={lawId === law.lawId ? "primary" : "secondary"}
              onClick={() => { setLawId(law.lawId); setTree(null); setLawHits([]); }}>
              {law.short} ({law.lawId})
            </Button>
          ))}
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto]">
          <div>
            <Label htmlFor="sec">Section</Label>
            <Input id="sec" className="mt-1" value={section} onChange={(e) => setSection(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="asof">As of date (optional, version history)</Label>
            <Input id="asof" type="date" className="mt-1" value={asOf} onChange={(e) => setAsOf(e.target.value)} />
          </div>
          <Button className="min-h-11 self-end" variant="secondary" onClick={() => void pullStatute()}>
            Fetch section
          </Button>
          <Button className="min-h-11 self-end" variant="secondary" onClick={() => void loadTree()}>
            Load table of contents
          </Button>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
          <div>
            <Label htmlFor="lawterm">Full-text search inside {lawId}</Label>
            <Input id="lawterm" className="mt-1" value={lawTerm} onChange={(e) => setLawTerm(e.target.value)}
              placeholder='e.g. "certificate of compliance" -supplemental' />
          </div>
          <Button className="min-h-11 self-end" variant="secondary" onClick={() => void searchLaw()}>
            Search law
          </Button>
        </div>
        {statuteErr ? <p role="alert" className="mt-3 text-sm text-warn">{statuteErr}</p> : null}
        {lawHits.length ? (
          <ul className="mt-4 grid gap-2">
            {lawHits.map((h) => (
              <li key={`${h.lawId}-${h.locationId}`} className="rounded-lg border border-border p-3 text-sm">
                <button type="button" className="text-left text-accent underline-offset-4 hover:underline"
                  onClick={() => void pullStatute(h.locationId)}>
                  {h.lawId} {h.locationId} — {h.title || h.docType}
                </button>
                {h.activeDate ? <span className="text-subtle"> · active {h.activeDate}</span> : null}
                {h.snippet ? <p className="mt-1 text-muted">{h.snippet}</p> : null}
              </li>
            ))}
          </ul>
        ) : null}
        {tree ? (
          <div className="mt-4">
            <p className="text-sm text-muted">
              {tree.name} ({tree.lawId}) · {tree.sectionCount.toLocaleString()} sections
              {tree.activeDate ? ` · current through ${tree.activeDate}` : ""}
            </p>
            <Input className="mt-2" value={tocQ} onChange={(e) => setTocQ(e.target.value)}
              placeholder="Filter contents by section or title…" aria-label="Filter table of contents" />
            <ul className="mt-3 grid max-h-96 gap-1 overflow-auto">
              {toc.map((entry) => (
                <li key={`${entry.locationId}-${entry.depth}`} style={{ paddingLeft: `${Math.min(entry.depth, 6) * 14}px` }}>
                  {entry.docType === "SECTION" ? (
                    <button type="button" className="min-h-11 text-left text-sm text-accent underline-offset-4 hover:underline"
                      onClick={() => void pullStatute(entry.locationId)}>
                      {entry.locationId} — {entry.title}{entry.repealed ? " (repealed)" : ""}
                    </button>
                  ) : (
                    <span className="text-sm font-medium text-fg">{entry.docType} {entry.docLevelId} — {entry.title}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {statuteMeta ? <p className="mt-4 font-mono text-xs text-subtle">{statuteMeta}</p> : null}
        {statuteText ? (
          <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-muted">
            {statuteText}
          </pre>
        ) : null}
        {snapNote ? <p className="mt-2 text-xs text-subtle">{snapNote}</p> : null}
        <div className="mt-5 border-t border-border pt-4">
          <h3 className="font-display text-base">Snapshot history — stored official versions</h3>
          <p className="mt-1 text-xs leading-normal text-muted">
            Every section fetched above is stored server-side as a hash-deduped version of the
            official NY Senate text, so amendments become visible over time. Snapshot search is
            Postgres full-text search (stemming, quoted phrases, -exclusion; ranked, not BM25)
            over stored sections only — a miss means the section is not stored yet, not that the
            term is absent from the law. Active date is NY Senate version
            metadata, not an effective date; nysenate.gov remains the official source.
          </p>
          {coverage.length ? (
            <p className="mt-3 text-xs leading-normal text-muted">
              Corpus coverage (stored sections / official TOC sections):{" "}
              {coverage.map((c) => c.coveragePct === null
                ? `${c.lawId} unknown yet (${c.snapshotVersions} version(s) stored; load its table of contents to set the denominator)`
                : `${c.lawId} ${c.ingestedSections}/${c.tocSections} (${c.coveragePct}%)`).join(" · ")}
              . Ingestion fetches official NY Senate text server-side in bounded batches of 10
              missing sections first, then oldest-seen refresh checks — it is not instant full-law
              ingestion and there is no background job.
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button className="min-h-11" variant="secondary" onClick={() => void loadSnapshots()}>
              Load snapshots for {lawId} {section}
            </Button>
            {signedIn ? (
              <Button className="min-h-11" variant="secondary" disabled={ingestBusy}
                onClick={() => void ingestBatch()}>
                {ingestBusy ? "Ingesting…" : `Ingest next 10 ${lawId} sections`}
              </Button>
            ) : (
              <span className="text-xs text-subtle">Sign in to ingest statute batches (protects the shared NY Senate quota).</span>
            )}
          </div>
          {ingestNote ? <p className="mt-2 text-xs text-subtle">{ingestNote}</p> : null}
          <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
            <div>
              <Label htmlFor="snapq">Search stored snapshots in {lawId}</Label>
              <Input id="snapq" className="mt-1" value={snapQ} onChange={(e) => setSnapQ(e.target.value)}
                placeholder='e.g. "certificate of compliance" -supplemental' />
            </div>
            <Button className="min-h-11 self-end" variant="secondary" onClick={() => void searchSnapshotsUi()}>
              Search snapshots
            </Button>
          </div>
          {snapErr ? <p role="alert" className="mt-3 text-sm text-warn">{snapErr}</p> : null}
          {snapHits.length ? (
            <ul className="mt-3 grid gap-2">
              {snapHits.map((h) => (
                <li key={h.id} className="rounded-lg border border-border p-3 text-sm">
                  <button type="button" className="text-left text-accent underline-offset-4 hover:underline"
                    onClick={() => void viewSnapshot(h.id)}>
                    {h.lawId} {h.section} — {h.title || "snapshot"}
                  </button>
                  <span className="text-subtle"> · rank {h.score}{h.activeDate ? ` · active ${h.activeDate}` : ""}</span>
                  {h.snippet ? <p className="mt-1 text-muted">{h.snippet}</p> : null}
                </li>
              ))}
            </ul>
          ) : null}
          {snapshots.length ? (
            <ul className="mt-3 grid gap-2">
              {snapshots.map((snap) => (
                <li key={snap.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3 text-sm">
                  <label className="flex min-h-11 items-center gap-2">
                    <input type="checkbox" checked={diffPick.includes(snap.id)}
                      onChange={(e) => setDiffPick((prev) =>
                        e.target.checked ? [...prev, snap.id].slice(-2) : prev.filter((x) => x !== snap.id))} />
                    <span>Diff</span>
                  </label>
                  <span className="text-muted">
                    {snap.lawId} {snap.section} · active {snap.activeDate ?? "unknown"} · fetched{" "}
                    {snap.fetchedAt.slice(0, 10)} · {snap.charCount.toLocaleString()} chars · hash{" "}
                    {snap.contentHash.slice(0, 12)}…
                  </span>
                  <Button type="button" size="sm" variant="secondary" onClick={() => void viewSnapshot(snap.id)}>
                    View text
                  </Button>
                  <a href={snap.sourceUrl} target="_blank" rel="noreferrer"
                    className="text-xs text-accent underline-offset-4 hover:underline">
                    Official source
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          {snapshots.length >= 2 ? (
            <Button className="mt-3 min-h-11" variant="secondary" disabled={diffPick.length !== 2}
              onClick={() => void runDiff()}>
              Diff two selected versions
            </Button>
          ) : null}
          {snapDiff ? (
            <div className="mt-3">
              <p className="text-sm text-muted">
                {snapDiff.added} added · {snapDiff.removed} removed · {snapDiff.unchanged} unchanged lines
                {snapDiff.truncated ? " (line list capped)" : ""}
              </p>
              <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed">
                {snapDiff.lines.filter((l) => l.kind !== "same").map((l, i) => (
                  <span key={i} className={l.kind === "added" ? "text-accent" : "text-warn"}>
                    {l.kind === "added" ? "+ " : "- "}{l.text}{"\n"}
                  </span>
                ))}
              </pre>
            </div>
          ) : null}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-display text-xl">Local ingest</h2>
        <p className="mt-1 text-sm text-muted">
          Docling-style local parse. Paste a brief, production letter, or
          multi-column ruling. Headings, tables, and reading order stay on this
          device — nothing is sent until you run the triad.
        </p>
        <Textarea
          className="mt-3 min-h-36"
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          placeholder="# Heading&#10;Paste the other side's brief…"
        />
        {ingest.headings.length || ingest.tables ? (
          <dl className="mt-4 grid gap-2 text-sm">
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-subtle">Headings</dt>
              <dd className="text-muted">{ingest.headings.join(" · ") || "—"}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-subtle">Words</dt>
              <dd className="tabular-nums text-muted">{ingest.words}</dd>
            </div>
          </dl>
        ) : null}
      </section>
      <Disclaimer />
    </div>
  );
}

function parseIngest(text: string) {
  const headings = text
    .split("\n")
    .filter((l) => /^#{1,3}\s|^(I{1,3}|IV|V|VI{0,3}|ARTICLE)\b/.test(l.trim()))
    .map((l) => l.replace(/^#+\s*/, "").trim())
    .slice(0, 12);
  const tables = /\|.+\|/.test(text);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return { headings, tables, words };
}
