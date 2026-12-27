import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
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

export const Route = createFileRoute("/brief-check")({ component: BriefCheckPage });

const SAMPLE =
  "NOTICE OF MOTION\nPoint I — CPL 245.20 discovery was incomplete. Miranda v Arizona, 384 U.S. 436 controls. TO BE VERIFIED exhibit date.\nCONCLUSION";

function BriefCheckPage() {
  const [text, setText] = useState(SAMPLE);
  const [statuteQ, setStatuteQ] = useState("245 discovery");
  const [docket, setDocket] = useState({
    court: "",
    docketNumber: "",
    caption: "",
    frequency: "daily" as const,
  });
  const result = useMemo(() => checkBrief(text), [text]);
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
          Paste a drafted motion/brief. NextLaw extracts citations, matches them against its
          verified bank with source links, flags unfinished markers and adverse language in your own
          context, and graphs what cites what. This is not Shepard&apos;s or KeyCite and does not
          prove good law — verify every authority in the official source. Not legal advice.
        </p>
      </header>

      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        aria-label="Motion or brief text"
      />
      <p className="font-mono text-xs text-subtle">
        {result.summary.total} unique citations · {result.summary.inBank} in verified bank ·{" "}
        {result.summary.notInBank} verify live · {result.unfinishedCount} unfinished ·{" "}
        {result.summary.adverseSignals} adverse-context signals
      </p>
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
