import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Disclaimer } from "@/components/disclaimer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { fetchNyLawTree, fetchNyStatute, fetchOpinionFullText, nyStatuteReadiness, searchNyLaw, searchOpinions } from "@/lib/courtlistener";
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
} from "@/lib/parity/opinion-search";
import { searchCriminalCenteredCorpus } from "@/lib/corpus";
import { PUBLIC_LEGAL_SOURCES, PUBLIC_SOURCE_KIND_LABEL } from "@/lib/public-sources";
import type { ResearchHit } from "@/lib/types";

type ResearchSearch = { q?: string };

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
  } | null>(null);
  const [readerBusy, setReaderBusy] = useState<string | null>(null);
  const [readerErr, setReaderErr] = useState<string | null>(null);
  const [findTerm, setFindTerm] = useState("");
  useEffect(() => {
    nyStatuteReadiness().then((r) => setStatuteReady(r.hasKey ? null : r.nextStep)).catch(() => setStatuteReady(null));
  }, []);
  const toc = useMemo(() => (tree ? filterToc(tree.toc, tocQ) : []), [tree, tocQ]);

  const corpus = useMemo(() => searchCriminalCenteredCorpus(q), [q]);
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
          <ul className="mt-3 space-y-3">
            {corpus.statutes.slice(0, 5).map((s) => (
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
            {corpus.cases.slice(0, 5).map((c) => (
              <li key={c.id} className="rounded-xl border border-border bg-surface p-4">
                <p className="font-display text-base">{c.name}</p>
                <p className="font-mono text-[11px] text-muted">{c.bluebook}</p>
                <p className="mt-2 text-sm leading-normal text-muted">{c.holding}</p>
              </li>
            ))}
          </ul>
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
          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <Label htmlFor="find-in-opinion">Find in opinion</Label>
              <Input
                id="find-in-opinion"
                className="mt-1"
                value={findTerm}
                onChange={(e) => setFindTerm(e.target.value)}
                placeholder="e.g. certificate of compliance"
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
              placeholder="e.g. certificate of compliance" />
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
