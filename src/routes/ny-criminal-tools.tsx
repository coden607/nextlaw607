import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Disclaimer } from "@/components/disclaimer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import {
  calculate3030, evaluateCpl245, parse3030Periods,
  type ChargeLevel, type Cpl245Status,
} from "@/lib/parity/ny-criminal-tools";

export const Route = createFileRoute("/ny-criminal-tools")({ component: ToolsPage });

function ToolsPage() {
  const [statuses, setStatuses] = useState<Record<string, Cpl245Status>>({});
  const [level, setLevel] = useState<ChargeLevel>("felony");
  const [periodsText, setPeriodsText] = useState(
    "2026-01-01,2026-01-31,chargeable,example — replace with real adjournments\n2026-01-31,2026-03-02,excluded,example — defense motion period",
  );
  const checklist = useMemo(() => evaluateCpl245(statuses), [statuses]);
  const calc = useMemo(() => {
    try { return { result: calculate3030(level, parse3030Periods(periodsText)), error: null as string | null }; }
    catch (e) { return { result: null, error: e instanceof Error ? e.message : "Invalid periods" }; }
  }, [level, periodsText]);
  function exportJson() {
    const blob = new Blob([JSON.stringify({ checklist, level, periodsText, calc: calc.result }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "nextlaw-ny-criminal-tools.json"; a.click();
    URL.revokeObjectURL(a.href);
  }
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pb-20">
      <header>
        <Badge>NY criminal tools · CPL 245 · CPL 30.30</Badge>
        <h1 className="mt-3 font-display text-3xl tracking-tight">Discovery checklist &amp; speedy-trial arithmetic</h1>
        <p className="mt-2 max-w-3xl text-sm leading-normal text-muted">
          Completeness and day-count aids only. They do not decide COC propriety or
          chargeability — classify every item/period yourself and verify current CPL text.
          Official statute: <a className="text-accent" href="https://www.nysenate.gov/legislation/laws/CPL/245.20" target="_blank" rel="noreferrer">CPL 245.20</a>
          {" · "}<a className="text-accent" href="https://www.nysenate.gov/legislation/laws/CPL/30.30" target="_blank" rel="noreferrer">CPL 30.30</a>
        </p>
      </header>
      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-display text-xl">CPL 245 discovery checklist</h2>
        <p className="mt-1 text-sm text-warn">{checklist.warning}</p>
        <ul className="mt-4 grid gap-2">
          {checklist.rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-3">
              <span className="min-w-52 flex-1 text-sm"><strong>{r.label}</strong><span className="block text-xs text-muted">{r.prompt}</span></span>
              <select aria-label={r.label} value={r.status}
                onChange={(e) => setStatuses({ ...statuses, [r.id]: e.target.value as Cpl245Status })}
                className="h-11 rounded-md border border-border bg-elevated px-2 text-sm">
                <option value="unknown">Unknown</option><option value="received">Received</option>
                <option value="missing">Missing</option><option value="na">N/A</option>
              </select>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-display text-xl">CPL 30.30 day chart</h2>
        <label className="mt-3 block text-sm">Top charge level{" "}
          <select value={level} onChange={(e) => setLevel(e.target.value as ChargeLevel)}
            className="h-11 rounded-md border border-border bg-elevated px-2">
            <option value="felony">Felony (6 months)</option>
            <option value="class_a_misdemeanor">Class A misdemeanor (90 days)</option>
            <option value="class_b_misdemeanor">Class B misdemeanor (60 days)</option>
            <option value="violation">Violation (30 days)</option>
          </select>
        </label>
        <p className="mt-2 text-xs text-muted">One period per line: YYYY-MM-DD,YYYY-MM-DD,chargeable|excluded,reason</p>
        <Textarea className="mt-2" rows={6} value={periodsText} onChange={(e) => setPeriodsText(e.target.value)} aria-label="Adjournment periods" />
        {calc.error ? <p className="mt-2 text-sm text-danger">{calc.error}</p> : calc.result ? (
          <div className="mt-3 text-sm">
            <p className="font-mono">{calc.result.chargeableDays} chargeable · {calc.result.excludedDays} excluded · limit {calc.result.limitDays} · remaining {calc.result.remainingDays}</p>
            <p className="mt-1 text-warn">{calc.result.warning}</p>
          </div>
        ) : null}
      </section>
      <Button className="min-h-11 self-start" onClick={exportJson}>Export checklist + chart JSON</Button>
      <Disclaimer />
    </div>
  );
}
