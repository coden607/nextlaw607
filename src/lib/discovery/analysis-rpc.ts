/**
 * Discovery + minutes analysis server functions (PR2, stacked on PR #68).
 * Deterministic checks always run. Model analysis (xAI, same key as the
 * triad/STT) layers on top ONLY when XAI_API_KEY is configured, and every
 * model finding is citation-validated: its quote must exist in the ingested
 * text or the finding is dropped. No key = honest label, never fake findings.
 * Discovery text is sent only to that configured provider, nowhere else.
 */
import { createServerFn } from "@tanstack/react-start";
import { randomUUID } from "node:crypto";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { authoritiesFor } from "./authorities";
import {
  deterministicAnalysis,
  quoteInCorpus,
  reportMarkdown,
  type AnalyzedFile,
} from "./analyze";
import type { AnalysisFinding, AnalysisResult, DocClass } from "./analysis-types";
import { buildArguments, complianceChecks } from "./arguments";

async function loadFiles(userId: string, setId: string): Promise<{ title: string; files: AnalyzedFile[] }> {
  const sql = await getSql();
  const sets = await sql<{ title: string }>`select title from discovery_sets
    where id = ${setId} and user_id = ${userId}`;
  if (!sets.length) throw new Error("Discovery set not found.");
  const rows = await sql<{
    id: string; name: string; doc_class: string; content: string;
    segments: AnalyzedFile["segments"];
  }>`select f.id, f.name, f.doc_class, t.content, t.segments
     from discovery_files f
     join discovery_file_texts t on t.file_id = f.id
     where f.set_id = ${setId} and f.user_id = ${userId} and f.status = 'ready'
     order by f.created_at asc`;
  return {
    title: sets[0].title,
    files: rows.map((r) => ({
      id: r.id, name: r.name,
      docClass: (r.doc_class ?? "discovery") as DocClass,
      content: r.content,
      segments: Array.isArray(r.segments) ? r.segments : [],
    })),
  };
}

async function modelFindings(
  files: AnalyzedFile[], jurisdiction: string,
): Promise<{ findings: AnalysisFinding[]; status: AnalysisResult["modelStatus"]; note: string }> {
  const apiKey = process.env.XAI_API_KEY?.trim();
  if (!apiKey)
    return { findings: [], status: "no_key",
      note: "No model key configured (XAI_API_KEY) — deterministic checks only (dates, times, quantities, names, missing pages, objections, defense-lead rules). Nothing was invented to fill the gap." };
  // Cap corpus sent to provider; label truncation honestly.
  const BUDGET = 120_000;
  let used = 0; let truncated = false;
  const blocks: string[] = [];
  for (const f of files) {
    const text = f.content.slice(0, Math.max(0, BUDGET - used));
    if (text.length < f.content.length) truncated = true;
    used += text.length;
    blocks.push(`=== FILE ${f.id} | ${f.name} | ${f.docClass} ===\n${text}`);
    if (used >= BUDGET) break;
  }
  const system = `You analyze criminal discovery and court minutes for defense leads. Jurisdiction: ${jurisdiction} (NY CPL/Penal Law unless stated otherwise).
Return ONLY JSON: {"findings":[{"category":"missing_elements|identification|search_seizure|statements_miranda|speedy_trial|discovery_violation|alibi|justification|entrapment|grand_jury|brady_rosario|preservation|confrontation_hearsay|newly_discovered|discrepancy|minutes","severity":"high|medium|low","strength":"strong_lead|moderate_lead|weak_lead|needs_verification","title":"...","explanation":"...","sources":[{"fileId":"...","locator":"p. 3 / line 12 / 12:34","quote":"EXACT quote copied from the file"}],"verify":["..."]}]}
Rules: every finding MUST quote exact text from the files; never invent facts, quotes, cases or statutes; do not cite case law (authority is attached separately from a verified library); label strength honestly; findings are leads, not conclusions.`;
  try {
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "grok-4.5", temperature: 0.1, max_tokens: 6000,
        messages: [{ role: "system", content: system }, { role: "user", content: blocks.join("\n\n") }],
      }),
    });
    if (!res.ok) throw new Error(`xAI API error ${res.status}`);
    const body = (await res.json()) as { choices: { message: { content: string } }[] };
    const raw = body.choices[0]?.message.content ?? "";
    const json = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as {
      findings?: Record<string, unknown>[];
    };
    const out: AnalysisFinding[] = [];
    let dropped = 0;
    for (const [i, f] of (json.findings ?? []).entries()) {
      const sources = ((f.sources as Record<string, string>[]) ?? [])
        .map((s) => {
          const file = quoteInCorpus(String(s.quote ?? ""), files);
          return file
            ? { fileId: file.id, fileName: file.name, locator: String(s.locator ?? "text"), quote: String(s.quote).slice(0, 400) }
            : null;
        })
        .filter(Boolean) as AnalysisFinding["sources"];
      if (!sources.length) { dropped++; continue; } // uncited model finding: never shown
      const category = String(f.category ?? "discrepancy") as AnalysisFinding["category"];
      out.push({
        id: `m${i}`, category,
        severity: (["high", "medium", "low"].includes(String(f.severity)) ? f.severity : "medium") as AnalysisFinding["severity"],
        strength: (["strong_lead", "moderate_lead", "weak_lead", "needs_verification"].includes(String(f.strength)) ? f.strength : "needs_verification") as AnalysisFinding["strength"],
        title: String(f.title ?? "Model finding").slice(0, 200),
        explanation: String(f.explanation ?? "").slice(0, 1000),
        sources,
        verify: ((f.verify as string[]) ?? []).map(String).slice(0, 5),
        authorities: authoritiesFor(category, jurisdiction, String(f.explanation ?? "")),
        origin: "model",
      });
    }
    return { findings: out, status: "used",
      note: `Model analysis used (xAI); ${dropped} uncited model finding(s) dropped by citation validation.${truncated ? " Corpus truncated to 120k chars for the model — deterministic checks still ran on everything." : ""}` };
  } catch (err) {
    return { findings: [], status: "error",
      note: `Model analysis failed (${err instanceof Error ? err.message : "unknown"}) — deterministic checks only. No findings were invented.` };
  }
}

export const runDiscoveryAnalysis = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { setId: string; jurisdiction?: string }) => input)
  .handler(async ({ context, data }): Promise<AnalysisResult & { report: string }> => {
    const jurisdiction = (data.jurisdiction ?? "NY").slice(0, 40);
    const { title, files } = await loadFiles(context.userId, data.setId);
    if (!files.length)
      throw new Error("No ready files in this set yet — upload discovery/minutes and wait for Ready.");
    const det = deterministicAnalysis(files, jurisdiction);
    const model = await modelFindings(files, jurisdiction);
    const allFindings = [...model.findings, ...det.findings];
    const result: AnalysisResult = {
      findings: allFindings,
      arguments: buildArguments(allFindings),
      checks: complianceChecks(files, allFindings, jurisdiction),
      timeline: det.timeline,
      modelStatus: model.status,
      modelNote: model.note,
      jurisdiction,
      analyzedFiles: files.length,
      generatedAt: new Date().toISOString(),
    };
    const sql = await getSql();
    await sql`insert into discovery_analyses (id, set_id, user_id, jurisdiction, model_status, result)
      values (${`ana_${randomUUID()}`}, ${data.setId}, ${context.userId}, ${jurisdiction},
        ${model.status}, ${JSON.stringify(result)}::jsonb)`;
    return { ...result, report: reportMarkdown(title, result) };
  });

export const getLatestDiscoveryAnalysis = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { setId: string }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<{ result: AnalysisResult }>`select result from discovery_analyses
      where set_id = ${data.setId} and user_id = ${context.userId}
      order by created_at desc limit 1`;
    return rows[0]?.result ?? null;
  });
