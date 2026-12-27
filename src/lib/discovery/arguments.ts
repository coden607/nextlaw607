/**
 * Argument finder + Brady / CPL 245 / CPL 30.30 compliance checks.
 *
 * Pure deterministic module over the same ingested case-file text and the
 * findings the discrepancy/defense-lead engine already produced. Every
 * argument is argued three ways from the SAME quoted sources — defense,
 * prosecution, and a neutral bench framing — so a judge, DA, or defense
 * lawyer each see the other side's best response and what still has to be
 * verified. This is issue-spotting from quoted text, not legal advice, not
 * a citator, and never a conclusion that a violation occurred: absence of
 * a signal in the uploaded set is labeled "no_signal", never compliance.
 */
import { extractDates, type AnalyzedFile } from "./analyze.ts";
import { authoritiesFor } from "./authorities.ts";
import type {
  AnalysisFinding,
  CaseArgument,
  ComplianceCheck,
  FindingCategory,
} from "./analysis-types.ts";
import type { FindingSource } from "./types.ts";

type Framing = { defense: string; prosecution: string; bench: string };

const FRAMING: Partial<Record<FindingCategory, Framing>> = {
  discrepancy: {
    defense:
      "The sources contradict each other on a material point; the contradiction impeaches the author/witness and may create reasonable doubt or support suppression/hearing cross.",
    prosecution:
      "The variance is immaterial, a transcription/rounding difference, or the sources describe different events; the contemporaneous record controls and the witness can explain it.",
    bench:
      "Decide materiality: do both quotes describe the same event, which source is contemporaneous, and does the conflict go to an element, credibility only, or neither?",
  },
  minutes: {
    defense:
      "The minutes preserve the issue / show testimony at odds with the paperwork; preserved error is reviewable and the inconsistency is impeachment.",
    prosecution:
      "The objection lacked the specific ground now argued, the ruling was correct on the merits, or any error was harmless given the remaining proof.",
    bench:
      "Was the ground stated with enough specificity to preserve it (CPL 470.05(2)), what exactly was ruled, and is the testimony/paperwork conflict material?",
  },
  missing_records: {
    defense:
      "Material referenced by the People's own pagination/records was not turned over — a CPL 245 completeness problem with remedies up to preclusion.",
    prosecution:
      "The pages do not exist, are duplicates, were produced elsewhere in the set, or were disclosed promptly once identified; any delay was not prejudicial.",
    bench:
      "Do the missing pages exist, were they in the People's possession/control, when were they demanded and produced, and what prejudice/remedy fits CPL 245.80?",
  },
  search_seizure: {
    defense:
      "The stop/search was warrantless or exceeded its lawful scope; the physical evidence is suppressible under CPL 710.20 and the NY Constitution.",
    prosecution:
      "The stop was lawful at inception and the search fits an exception (consent, search incident, inventory, plain view, automobile) or attenuation/inevitable discovery applies.",
    bench:
      "What was the lawful basis at each escalation (De Bour level), was consent voluntary and proved, and which exception — if any — the People actually established at the hearing?",
  },
  statements_miranda: {
    defense:
      "The custodial statement was taken without valid Miranda waiver, after a request for counsel, or involuntarily; it must be suppressed under CPL 60.45.",
    prosecution:
      "Warnings were given, waiver was knowing/voluntary (signed/recorded), the statement was spontaneous or non-custodial, and no unequivocal counsel request was made.",
    bench:
      "Custody, warnings, waiver proof, recording compliance, and whether any counsel request was unequivocal — decided on the Huntley record, not the paperwork alone.",
  },
  identification: {
    defense:
      "The identification procedure was unduly suggestive and no independent source supports an in-court ID; suppress under Wade/Rodriguez.",
    prosecution:
      "The procedure was confirmatory or fairly conducted, the witness knew the defendant, and an independent source exists in any event.",
    bench:
      "Suggestiveness of the procedure as actually conducted, confirmatory-ID predicate, and independent-source factors if the pretrial ID falls.",
  },
  speedy_trial: {
    defense:
      "Chargeable delay exceeds the CPL 30.30 period and/or the certificate of compliance was improper, so readiness was illusory and dismissal is required.",
    prosecution:
      "The adjournments are excludable (defense requests/consent, motion practice, exceptional circumstances) and the COC was proper after due diligence.",
    bench:
      "A day-by-day chart classifying every adjournment, COC propriety when filed, and the correct statutory period for the top charge — totals alone decide nothing.",
  },
  discovery_violation: {
    defense:
      "Mandatory CPL 245.20 material was late, missing, or undisclosed when the COC was filed; remedies run to preclusion and, with 30.30, dismissal.",
    prosecution:
      "Due diligence was exercised, the material was not in the People's possession/control or was produced promptly, and any late disclosure caused no prejudice.",
    bench:
      "Possession/control, diligence, timing against the COC and the 35-day challenge window, prejudice, and the least severe remedy that cures it (CPL 245.80).",
  },
  brady_rosario: {
    defense:
      "Exculpatory/impeachment material was suppressed or disclosed too late to use effectively — Brady/Giglio and CPL 245.20(1)(k).",
    prosecution:
      "The material was disclosed, is not favorable, or is not material in light of the whole record; impeachment was cumulative.",
    bench:
      "Favorability, suppression (including constructive knowledge), and materiality on the full record — plus disclosure timing against hearings/trial.",
  },
  alibi: {
    defense:
      "Whereabouts evidence negates presence, an element the People must prove; corroborated alibi creates reasonable doubt.",
    prosecution:
      "The alibi is uncorroborated, inconsistent, or covers the wrong time window; identification/presence proof remains sufficient.",
    bench:
      "CPL 250.20 notice timeliness, corroboration quality, and whether the alibi window actually covers the charged conduct.",
  },
  justification: {
    defense:
      "Once raised, the People must disprove justification (Penal Law Article 35) beyond a reasonable doubt; the facts support it.",
    prosecution:
      "The defendant was the initial aggressor, could safely retreat, or used more force than reasonably believed necessary.",
    bench:
      "Whether the evidence, viewed favorably to the defense, requires a justification charge, and the retreat/initial-aggressor facts for the jury.",
  },
  entrapment: {
    defense:
      "Government inducement caused the offense and predisposition is not proved (Penal Law 40.05).",
    prosecution:
      "Only an opportunity was provided; readiness/predisposition is shown by the defendant's own conduct and statements.",
    bench:
      "Inducement vs opportunity on the recordings, and predisposition evidence independent of the inducement itself.",
  },
  grand_jury: {
    defense:
      "The grand jury proceeding was defective or the evidence legally insufficient; dismiss/reduce under CPL 210.20.",
    prosecution:
      "The evidence, viewed favorably, establishes a prima facie case and any instructional defect did not impair the proceeding's integrity.",
    bench:
      "Legal sufficiency count-by-count, correctness/completeness of legal instructions, and impairment of integrity — on the minutes.",
  },
  missing_elements: {
    defense:
      "The paperwork is conclusory on an element (mental state, possession, concert); each element needs proof beyond a reasonable doubt.",
    prosecution:
      "The element is proved circumstantially by the totality — conduct, statements, forensic links — and the jury may infer it.",
    bench:
      "Element-by-element sufficiency on the trial evidence, not the accusatory instrument's conclusions.",
  },
  preservation: {
    defense: "The issue was preserved by timely, specific objection and an adverse ruling.",
    prosecution: "The ground argued now was never stated below; review is unpreserved or the error harmless.",
    bench: "Specificity of the objection, the ruling obtained, and harmless-error analysis if error is found.",
  },
  confrontation_hearsay: {
    defense: "Testimonial hearsay was admitted without confrontation or a valid exception; the error is not harmless.",
    prosecution: "The statement is non-testimonial, fits an exception, or the declarant testified and was cross-examined.",
    bench: "Testimonial character, exception predicate, and harmlessness on the remaining proof.",
  },
  newly_discovered: {
    defense: "Newly discovered evidence (CPL 440.10(1)(g)) would probably change the result and could not have been produced earlier with due diligence.",
    prosecution: "The evidence is cumulative/impeaching only, was discoverable earlier, or would not probably change the verdict.",
    bench: "Due diligence, probability of a different result, and whether a hearing is required.",
  },
};

const FALLBACK: Framing = {
  defense: "The quoted material supports raising this issue by motion/hearing.",
  prosecution: "The quoted material, in full context, does not establish the claimed defect or any prejudice.",
  bench: "Decide on the full record: what the quotes prove, what they do not, and what further proof each side needs.",
};

/** Every finding becomes one three-sided argument; strongest first. */
export function buildArguments(findings: AnalysisFinding[]): CaseArgument[] {
  const rank = { strong_lead: 0, moderate_lead: 1, needs_verification: 2, weak_lead: 3 } as const;
  const sev = { high: 0, medium: 1, low: 2 } as const;
  return [...findings]
    .sort((a, b) => sev[a.severity] - sev[b.severity] || rank[a.strength] - rank[b.strength])
    .map((f, i) => {
      const framing = FRAMING[f.category] ?? FALLBACK;
      return {
        id: `arg${i + 1}`,
        issue: f.title,
        category: f.category,
        strength: f.strength,
        defense: `${framing.defense} Lead: ${f.explanation}`,
        prosecution: framing.prosecution,
        bench: framing.bench,
        sources: f.sources,
        verify: f.verify,
        authorities: f.authorities,
      };
    });
}

function quoteSources(files: AnalyzedFile[], pattern: RegExp, max = 3): FindingSource[] {
  const out: FindingSource[] = [];
  for (const file of files) {
    for (const raw of file.content.split(/(?<=[.!?])\s+|\n+/)) {
      const text = raw.trim();
      if (text.length >= 20 && pattern.test(text)) {
        out.push({ fileId: file.id, fileName: file.name, locator: "text", quote: text.slice(0, 400) });
        if (out.length >= max) return out;
      }
    }
  }
  return out;
}

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
}

/**
 * Structured Brady / CPL 245 / CPL 30.30 checks over the uploaded set.
 * Signals are quoted; silence is "no_signal" (the set may simply not
 * contain the COC, disclosure log, or court calendar), never a conclusion.
 */
export function complianceChecks(
  files: AnalyzedFile[],
  findings: AnalysisFinding[],
  jurisdiction: string,
): ComplianceCheck[] {
  const checks: ComplianceCheck[] = [];
  const add = (c: Omit<ComplianceCheck, "id" | "authorities"> & { category: FindingCategory }) => {
    const { category, ...rest } = c;
    checks.push({
      ...rest,
      id: `chk${checks.length + 1}`,
      authorities: authoritiesFor(category, jurisdiction, rest.detail),
    });
  };

  // --- Brady / Giglio / CPL 245.20(1)(k) ---
  const brady = quoteSources(
    files,
    /\b(recant|inconsistent statement|prior (complaint|disciplinary)|giglio|impeachment|exculpatory|credibility (issue|concern)|substantiated (complaint|misconduct))\b/i,
  );
  add({
    area: "brady", category: "brady_rosario",
    status: brady.length ? "flag" : "no_signal",
    title: brady.length
      ? "Brady/Giglio signal in the set — disclosure timing must be pinned down"
      : "Brady/Giglio: no impeachment/exculpatory signal in the uploaded set",
    detail: brady.length
      ? "The set references impeachment/exculpatory material. The question is when the full file was disclosed relative to hearings/trial, not whether it exists."
      : "Nothing uploaded speaks to impeachment disclosure. That proves neither disclosure nor suppression — the disclosure log/COC attachments decide it.",
    sources: brady,
    verify: [
      "Demand the CPL 245.20(1)(k) disclosure record with dates for every testifying witness.",
      "Compare disclosure dates against suppression-hearing and trial dates.",
    ],
  });

  // --- CPL 245 completeness / COC ---
  const coc = quoteSources(files, /\b(certificate of compliance|statement of readiness|supplemental certificate)\b/i);
  const referenced = quoteSources(
    files,
    /\b(body[- ]?worn camera|bodycam|dashcam|surveillance video|lab report|ballistics|dna (test|results)|photo array|lineup)\b/i,
  );
  const missing = findings.filter((f) => f.category === "missing_records");
  add({
    area: "cpl_245", category: "discovery_violation",
    status: missing.length || referenced.length ? "flag" : "no_signal",
    title: missing.length
      ? "CPL 245: missing pages/records flagged against the People's own pagination"
      : referenced.length
        ? "CPL 245: recordings/lab/ID material referenced — production must be verified item by item"
        : "CPL 245: no COC or referenced-material signal in the uploaded set",
    detail: [
      coc.length
        ? "A certificate of compliance / readiness statement appears in the set; its propriety turns on due diligence at filing."
        : "No certificate of compliance appears in the uploaded set, so COC propriety cannot be assessed from these files alone.",
      referenced.length
        ? "Referenced recordings/lab/ID items must each be matched to an actual production and date."
        : "",
    ].filter(Boolean).join(" "),
    sources: [...missing.flatMap((f) => f.sources), ...referenced, ...coc].slice(0, 4),
    verify: [
      "Match every referenced item to a production date; list anything never produced.",
      "Calendar the CPL 245.50 challenge window from the COC filing date.",
      "Check whether supplemental COCs explain late material (due diligence).",
    ],
  });

  // --- CPL 30.30 clock ---
  const arraignment = quoteSources(files, /\barraign(ed|ment)\b/i);
  const adjournments = quoteSources(files, /\b(adjourn(ed|ment)|not ready|consent to (the )?adjournment|excludable)\b/i);
  const allDates = [...new Set(files.flatMap((f) => extractDates(f.content)))].sort();
  const arraignDates = [...new Set(arraignment.flatMap((s) => extractDates(s.quote)))].sort();
  const start = arraignDates[0] ?? allDates[0];
  const end = allDates[allDates.length - 1];
  const span = start && end && end > start ? daysBetween(start, end) : null;
  add({
    area: "cpl_30_30", category: "speedy_trial",
    status: span != null || adjournments.length ? "needs_dates" : "no_signal",
    title: span != null
      ? `CPL 30.30: ${span} calendar days span the dated material (${start} → ${end}) — chargeable time not computed`
      : "CPL 30.30: no arraignment/adjournment dates in the uploaded set",
    detail:
      "Calendar span is not chargeable time. Exclusions (defense requests/consent, motion practice, exceptional circumstances), the top charge's statutory period, and COC propriety decide the clock; none of that can be computed from quotes alone, so no violation is asserted here.",
    sources: [...arraignment, ...adjournments, ...coc].slice(0, 4),
    verify: [
      "Build the day-by-day 30.30 chart from arraignment; classify each adjournment on the record.",
      "Confirm the statutory period from the top charge and whether readiness was ever validly declared.",
      "Separately assess constitutional speedy trial (CPL 30.20) — it is not interchangeable with 30.30.",
    ],
  });

  return checks;
}
