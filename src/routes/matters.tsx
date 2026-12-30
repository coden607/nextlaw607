import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Disclaimer } from "@/components/disclaimer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import type { SavedAuthority, ServerMatter } from "@/lib/matters/core";
import {
  createSavedAuthority, createServerMatter, deleteSavedAuthority,
  deleteServerMatter, exportMyData, listSavedAuthorities, listServerMatters,
} from "@/lib/matters/rpc";
import { useCounsel } from "@/lib/store";
import { PRACTICE_LABEL, type PracticeArea } from "@/lib/types";

export const Route = createFileRoute("/matters")({ component: Matters });

function download(name: string, body: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: "application/json" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

function Matters() {
  const navigate = useNavigate();
  const { user, isPending } = useCurrentUserState();
  const localMatters = useCounsel((s) => s.matters);
  const drafts = useCounsel((s) => s.drafts);
  const activeId = useCounsel((s) => s.activeMatterId);
  const setActive = useCounsel((s) => s.setActiveMatter);
  const delLocal = useCounsel((s) => s.deleteMatter);
  const [serverMatters, setServerMatters] = useState<ServerMatter[] | null>(null);
  const [authorities, setAuthorities] = useState<SavedAuthority[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cite, setCite] = useState("");
  const [citeUrl, setCiteUrl] = useState("");
  const signedIn = Boolean(user && !user.isDevFallback);

  const refresh = useCallback(async () => {
    if (!signedIn) return;
    try {
      setServerMatters(await listServerMatters());
      setAuthorities(await listSavedAuthorities());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load account matters.");
    }
  }, [signedIn]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function moveLocalToAccount() {
    // Explicit only: local facts/parties upload solely on this tap.
    setError(null);
    try {
      const movable = localMatters.filter((m) => !m.caption.startsWith("DEMO"));
      for (const m of movable) {
        await createServerMatter({ data: { ...m } });
      }
      setNotice(movable.length
        ? `Moved ${movable.length} local matter(s) to your account. Local copies remain on this device until you close them.`
        : "No non-demo local matters to move.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Move failed.");
    }
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 pb-20">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge>Matter files</Badge>
          <h1 className="mt-3 font-display text-3xl tracking-tight">The file room</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            {signedIn
              ? "Account matters are saved to your private NextLaw607 account (durable database, only you can see them). Device-local matters stay on this browser until you explicitly move them. Nothing here is a court filing."
              : "Local to this browser. Sign in to save matters, research trails, and authorities to your private account. Nothing here is a court filing."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {signedIn ? (
            <>
              <Button variant="secondary" onClick={() => void moveLocalToAccount()}>
                Move local matters to my account
              </Button>
              <Button variant="secondary" onClick={() => void exportMyData().then((d) => download("nextlaw607-export.json", JSON.stringify(d, null, 2)))}>
                Export my data (JSON)
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={() => navigate({ to: "/login" })}>Sign in</Button>
          )}
          <Button onClick={() => navigate({ to: "/intake" })}>New intake</Button>
        </div>
      </header>
      {notice ? <p className="text-sm text-muted">{notice}</p> : null}
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}

      {signedIn ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-xl">Account matters</h2>
          {serverMatters === null ? (
            <p className="text-sm text-muted">Loading…</p>
          ) : serverMatters.length === 0 ? (
            <p className="rounded-xl border border-border bg-surface p-6 text-sm text-muted">
              No account matters yet. Move local matters up, or start a new intake.
            </p>
          ) : (
            <ul className="space-y-3">
              {serverMatters.map((m) => (
                <li key={m.id} className="rounded-xl border border-border bg-surface p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-xl">{m.caption}</h3>
                    <Badge>{m.status}</Badge>
                    <Badge tone="accent">account</Badge>
                  </div>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-subtle">
                    {PRACTICE_LABEL[m.practice as PracticeArea] ?? m.practice} · {m.county} County
                  </p>
                  <p className="mt-3 text-sm leading-normal text-muted">{m.facts}</p>
                  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {m.parties.map((p) => (
                      <li key={p.role + p.name}><span className="text-subtle">{p.role}:</span> {p.name}</li>
                    ))}
                  </ul>
                  <Button size="sm" variant="ghost" className="mt-3"
                    onClick={() => void deleteServerMatter({ data: { id: m.id } }).then(refresh)}>
                    Delete from account
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <h2 className="mt-4 font-display text-xl">Saved authorities</h2>
          <p className="text-sm text-muted">
            Your saved citations with source links. Not Shepard&apos;s/KeyCite — verify every authority officially.
          </p>
          <div className="flex flex-wrap gap-2">
            <Input aria-label="Citation" placeholder="People v. De Bour, 40 NY2d 210" value={cite} onChange={(e) => setCite(e.target.value)} />
            <Input aria-label="Source URL" placeholder="https://…" value={citeUrl} onChange={(e) => setCiteUrl(e.target.value)} />
            <Button variant="secondary" disabled={!cite.trim()}
              onClick={() => void createSavedAuthority({ data: { cite, sourceUrl: citeUrl } })
                .then(() => { setCite(""); setCiteUrl(""); return refresh(); })
                .catch((e: unknown) => setError(e instanceof Error ? e.message : "Save failed."))}>
              Save authority
            </Button>
          </div>
          {authorities.length ? (
            <ul className="grid gap-2">
              {authorities.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3 text-sm">
                  <span>{a.cite}{a.pin ? `, at ${a.pin}` : ""}</span>
                  {a.sourceUrl ? <a href={a.sourceUrl} target="_blank" rel="noreferrer" className="text-accent">Source</a> : null}
                  {a.note ? <span className="text-muted">{a.note}</span> : null}
                  <Button size="sm" variant="ghost"
                    onClick={() => void deleteSavedAuthority({ data: { id: a.id } }).then(refresh)}>
                    Delete
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">None saved yet. You can also save citations from Brief Check.</p>
          )}
        </section>
      ) : isPending ? null : (
        <p className="text-sm text-muted">
          <Link to="/login" className="text-accent">Sign in</Link> for account matters, trails, and saved authorities.
        </p>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xl">Device-local matters</h2>
        {localMatters.length === 0 ? (
          <p className="rounded-xl border border-border bg-surface p-6 text-sm text-muted">No local matters yet.</p>
        ) : (
          <ul className="space-y-3">
            {localMatters.map((m) => {
              const related = drafts.filter((d) => d.matterId === m.id);
              const last = related[0];
              return (
                <li key={m.id} className="rounded-xl border border-border bg-surface p-5">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-xl">{m.caption}</h3>
                        {m.id === activeId ? <Badge tone="accent">Active</Badge> : null}
                        <Badge>{m.status}</Badge>
                        <Badge>this device</Badge>
                      </div>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-subtle">
                        {PRACTICE_LABEL[m.practice]} · {m.county} County
                      </p>
                      <p className="mt-3 text-sm leading-normal text-muted">{m.facts}</p>
                      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                        {m.parties.map((p) => (
                          <li key={p.role + p.name}><span className="text-subtle">{p.role}:</span> {p.name}</li>
                        ))}
                      </ul>
                      {last ? (
                        <p className="mt-3 font-mono text-xs text-muted">
                          Last draft · {last.title} · score {last.criticScore ?? "—"}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button size="sm" variant={m.id === activeId ? "primary" : "secondary"} onClick={() => setActive(m.id)}>
                        Make active
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => navigate({ to: "/draft" })}>Draft</Button>
                      <Button size="sm" variant="ghost" onClick={() => delLocal(m.id)}>Close file</Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <Disclaimer />
    </div>
  );
}
