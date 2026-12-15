import type { DiscoverySegment } from "./types.ts";

export type AuditSourceFile = {
  id: string;
  name: string;
  kind: "document" | "audio" | "video";
  sizeBytes: number;
  status: string;
  error: string | null;
  text?: string;
  segments?: DiscoverySegment[];
};

export type AuditClaim = {
  fileId: string;
  fileName: string;
  chunkIndex: number;
  event: string;
  subject: string;
  attribute: string;
  value: string;
  quote: string;
  locator: string;
  confidence: "high" | "medium" | "low";
};

export type AuditFinding = {
  id: string;
  kind: "date_conflict" | "time_conflict" | "person_conflict" | "location_conflict" | "statement_conflict" | "fact_conflict";
  severity: "high" | "medium" | "low";
  title: string;
  explanation: string;
  sources: Array<{ fileId: string; fileName: string; locator: string; quote: string; value: string }>;
  status: "candidate_for_human_review";
};

export type AuditIssue = {
  id: string;
  title: string;
  category: string;
  whyFlagged: string;
  reviewSteps: string[];
  matchingFiles: Array<{ fileId: string; fileName: string }>;
  triggered: boolean;
  authorityStatus: "PENDING VERIFICATION";
};

export type AuditTimelineItem = {
  date: string;
  time: string | null;
  fileId: string;
  fileName: string;
  locator: string;
  quote: string;
};

export type AuditReport = {
  version: 1;
  generatedAt: string;
  coverage: {
    totalFiles: number;
    readableFiles: number;
    unreadableFiles: number;
    textCharacters: number;
    claimCount: number;
    chunkCount: number;
    aiExtraction: "complete" | "partial" | "unavailable" | "not_enabled";
  };
  gaps: Array<{ fileId: string; fileName: string; status: string; reason: string }>;
  duplicateTextGroups: Array<{ fileIds: string[]; fileNames: string[] }>;
  contradictions: AuditFinding[];
  timeline: AuditTimelineItem[];
  legalIssueLeads: AuditIssue[];
  limitations: string[];
};

export type TextChunk = {
  index: number;
  text: string;
  locator: string;
  sourceSegments: Array<{ text: string; locator: string }>;
};

const MAX_CHUNK_CHARS = 8_000;

function locatorFor(segment: DiscoverySegment): string {
  if (segment.page != null) return `p. ${segment.page}`;
  if (segment.start != null) {
    const seconds = Math.floor(segment.start);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  }
  return "locator unavailable";
}

/** Split extracted text while retaining the source page/time locator. */
export function chunkDiscoveryText(
  content: string,
  segments: DiscoverySegment[],
  maxChars = MAX_CHUNK_CHARS,
): TextChunk[] {
  if (!Number.isInteger(maxChars) || maxChars < 500) throw new Error("maxChars must be at least 500");
  const source = segments.length > 0
    ? segments.map((segment) => ({ text: segment.text, locator: locatorFor(segment) }))
    : content.trim() ? [{ text: content, locator: "locator unavailable" }] : [];
  const chunks: TextChunk[] = [];
  let current = "";
  let currentSegments: Array<{ text: string; locator: string }> = [];
  const flush = () => {
    if (!current.trim()) return;
    const locators = [...new Set(currentSegments.map((segment) => segment.locator))];
    chunks.push({
      index: chunks.length,
      text: current.trim(),
      locator: locators.length === 1 ? locators[0] : "multiple source locators",
      sourceSegments: [...currentSegments],
    });
    current = "";
    currentSegments = [];
  };
  for (const segment of source) {
    const text = segment.text ?? "";
    if (!text.trim()) continue;
    if (text.length > maxChars) {
      flush();
      for (let offset = 0; offset < text.length; offset += maxChars) {
        const part = text.slice(offset, offset + maxChars);
        chunks.push({
          index: chunks.length,
          text: part,
          locator: segment.locator,
          sourceSegments: [{ text: part, locator: segment.locator }],
        });
      }
      continue;
    }
    const next = current ? `${current}\n\n${text}` : text;
    if (current && next.length > maxChars) flush();
    current = current ? `${current}\n\n${text}` : text;
    currentSegments.push(segment);
  }
  flush();
  return chunks.map((chunk, index) => ({ ...chunk, index }));
}

function normalizeQuote(value: string): string {
  return value.normalize("NFKC").replace(/\s+/g, " ").trim().toLocaleLowerCase("en-US");
}

/** Accept only model claims whose quotations occur verbatim (modulo whitespace/case) in the source chunk. */
export function validateExtractedClaims(
  raw: unknown,
  sourceText: string,
  source: { fileId: string; fileName: string; chunkIndex: number; locator: string; sourceSegments?: Array<{ text: string; locator: string }> },
): AuditClaim[] {
  if (!raw || typeof raw !== "object" || !Array.isArray((raw as { claims?: unknown }).claims)) return [];
  const haystack = normalizeQuote(sourceText);
  const allowedConfidence = new Set(["high", "medium", "low"]);
  const claims: AuditClaim[] = [];
  for (const item of (raw as { claims: unknown[] }).claims.slice(0, 80)) {
    if (!item || typeof item !== "object") continue;
    const c = item as Record<string, unknown>;
    const fields = ["event", "subject", "attribute", "value", "quote"];
    if (fields.some((key) => typeof c[key] !== "string")) continue;
    const event = String(c.event).trim().slice(0, 120);
    const subject = String(c.subject).trim().slice(0, 100);
    const attribute = String(c.attribute).trim().slice(0, 100);
    const value = String(c.value).trim().slice(0, 240);
    const quote = String(c.quote).trim().slice(0, 600);
    if (!event || !subject || !attribute || !value || quote.length < 8) continue;
    if (!haystack.includes(normalizeQuote(quote))) continue;
    const confidence = String(c.confidence ?? "low");
    const matchingSegment = source.sourceSegments?.find((segment) =>
      normalizeQuote(segment.text).includes(normalizeQuote(quote)),
    );
    claims.push({
      ...source,
      event,
      subject,
      attribute,
      value,
      quote,
      locator: matchingSegment?.locator ?? source.locator,
      confidence: allowedConfidence.has(confidence) ? confidence as AuditClaim["confidence"] : "low",
    });
  }
  return claims;
}

function keyPart(value: string): string {
  return value.normalize("NFKC").toLocaleLowerCase("en-US").replace(/[^a-z0-9]+/g, " ").trim();
}

function findingKind(attribute: string): AuditFinding["kind"] {
  const key = keyPart(attribute);
  if (/date|day/.test(key)) return "date_conflict";
  if (/time|hour|minute/.test(key)) return "time_conflict";
  if (/person|identity|name|speaker/.test(key)) return "person_conflict";
  if (/location|address|place/.test(key)) return "location_conflict";
  if (/statement|said|reported|admission|denial/.test(key)) return "statement_conflict";
  return "fact_conflict";
}

/** Cross-source disagreement candidates; never labels a discrepancy as proven falsity. */
export function findContradictionCandidates(claims: AuditClaim[]): AuditFinding[] {
  const groups = new Map<string, AuditClaim[]>();
  for (const claim of claims) {
    const key = [claim.event, claim.subject, claim.attribute].map(keyPart).join("|");
    if (!key.replaceAll("|", "")) continue;
    groups.set(key, [...(groups.get(key) ?? []), claim]);
  }
  const findings: AuditFinding[] = [];
  for (const [key, group] of groups) {
    const byValue = new Map<string, AuditClaim[]>();
    for (const claim of group) {
      const valueKey = keyPart(claim.value);
      byValue.set(valueKey, [...(byValue.get(valueKey) ?? []), claim]);
    }
    if (byValue.size < 2) continue;
    const allFiles = new Set(group.map((claim) => claim.fileId));
    if (allFiles.size < 2) continue;
    const sources = [...byValue.values()].flat().map((claim) => ({
      fileId: claim.fileId,
      fileName: claim.fileName,
      locator: claim.locator,
      quote: claim.quote,
      value: claim.value,
    }));
    const [event, subject, attribute] = key.split("|");
    findings.push({
      id: `conflict_${findings.length + 1}`,
      kind: findingKind(attribute ?? ""),
      severity: group.some((claim) => claim.confidence === "high") ? "medium" : "low",
      title: `Conflicting accounts: ${subject} — ${attribute}`,
      explanation: `Sources describe the same normalized event/subject/attribute differently (${event}). This is a discrepancy candidate, not a finding that either source is false; verify context, timing, and whether the statements address the same event.`,
      sources,
      status: "candidate_for_human_review",
    });
  }
  return findings;
}

function validDate(year: number, month: number, day: number): string | null {
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const MONTHS: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
};

/** Extract explicit dates/times only; no inferred dates, time zones, or deadline calculations. */
export function extractTimeline(files: AuditSourceFile[]): AuditTimelineItem[] {
  const out: AuditTimelineItem[] = [];
  for (const file of files) {
    for (const segment of file.segments ?? []) {
      const text = segment.text ?? "";
      const dates: string[] = [];
      for (const match of text.matchAll(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/g)) {
        const d = validDate(Number(match[1]), Number(match[2]), Number(match[3]));
        if (d) dates.push(d);
      }
      for (const match of text.matchAll(/\b(\d{1,2})[/-](\d{1,2})[/-](20\d{2})\b/g)) {
        const d = validDate(Number(match[3]), Number(match[1]), Number(match[2]));
        if (d) dates.push(d);
      }
      for (const match of text.matchAll(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),?\s+(20\d{2})\b/gi)) {
        const d = validDate(Number(match[3]), MONTHS[match[1].toLowerCase()], Number(match[2]));
        if (d) dates.push(d);
      }
      if (dates.length === 0) continue;
      const timeMatch = text.match(/\b(0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM)\b|\b([01]?\d|2[0-3]):([0-5]\d)\b/i);
      const time = timeMatch
        ? timeMatch[0].replace(/\s+/g, " ").toUpperCase()
        : null;
      const locator = segment.page != null
        ? `p. ${segment.page}`
        : segment.start != null
          ? `${Math.floor(segment.start / 60)}:${String(Math.floor(segment.start % 60)).padStart(2, "0")}`
          : "locator unavailable";
      for (const date of new Set(dates)) {
        out.push({ date, time, fileId: file.id, fileName: file.name, locator, quote: text.slice(0, 800) });
      }
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? ""));
}

const ISSUE_RULES: Array<Omit<AuditIssue, "matchingFiles"> & { pattern: RegExp }> = [
  { id: "article_245", title: "Discovery compliance / due diligence", category: "CPL Article 245", whyFlagged: "The production contains references to discovery, disclosure, a certificate of compliance, or a compliance report. Compare each certificate against the actual production, due-diligence steps, supplemental disclosures, and outstanding items.", reviewSteps: ["Build a file-by-file production ledger with received dates and hashes.", "Compare each COC and supplemental COC to the actual materials available at that time.", "Identify missing, late, inaccessible, corrupted, or undisclosed items and the prosecution's documented search/inquiry.", "Verify current CPL 245.20, 245.50, 245.60, 245.70 and controlling appellate authority."], authorityStatus: "PENDING VERIFICATION", pattern: /certificate of compliance|\bCOC\b|discovery package|discovery compliance|disclosure|discovery/i },
  { id: "brady_rosario", title: "Potential favorable / impeachment / prior-statement material", category: "Brady / Giglio / Rosario / CPL 245", whyFlagged: "References suggest potentially favorable evidence, impeachment material, prior statements, or witness materials should be reconciled.", reviewSteps: ["Compare all witness statements across dates and formats.", "Identify inconsistent accounts, benefits, promises, pending charges, bias, and impeachment.", "Verify whether the material was disclosed, when, and in what usable form.", "Determine whether the prosecution or law-enforcement team possessed or controlled it; do not assume private third-party records are prosecution-held."], authorityStatus: "PENDING VERIFICATION", pattern: /brady|giglio|rosario|impeach|exculpatory|favorable evidence|prior statement/i },
  { id: "speedy_trial", title: "Readiness / speedy-trial chronology", category: "CPL 30.30 / 30.20", whyFlagged: "The materials mention readiness, adjournments, COC, filing dates, or speedy-trial events.", reviewSteps: ["Verify commencement and each relevant arraignment date from court records.", "Create a complete appearance/adjournment ledger with who requested each adjournment and the stated reason.", "Reconcile each readiness declaration with COC validity and discovery status under the law then in effect.", "Apply exclusions only from verified minutes/orders and calculate separately under CPL 30.30 and constitutional speedy-trial standards."], authorityStatus: "PENDING VERIFICATION", pattern: /30\.30|30\.20|speedy trial|readiness|adjournment|certificate of compliance|\bCOC\b/i },
  { id: "grand_jury", title: "Grand-jury notice / right to testify / proceedings", category: "CPL 190.50 / 190.25 / 210.20", whyFlagged: "References indicate grand-jury proceedings, notice, service, waiver, or indictment materials.", reviewSteps: ["Establish felony-complaint arraignment and grand-jury submission dates from certified records.", "Inspect notice content, service method, recipients, transmission and receipt proof, and reasonable opportunity to appear.", "Compare notice and waiver records with CPL 190.50(5) as then in effect.", "Review the complete available grand-jury minutes for legal sufficiency, instructions, and material defects; verify preservation and remedy."], authorityStatus: "PENDING VERIFICATION", pattern: /grand[ -]jury|190\.50|190\.25|notice to testify|waiver of.*testify|indictment/i },
  { id: "preliminary_hearing", title: "Preliminary-hearing request / felony hearing", category: "CPL Article 180", whyFlagged: "References indicate a felony hearing, preliminary hearing, waiver, or replacement by grand-jury action.", reviewSteps: ["Verify the local-court arraignment, request, scheduling, waiver, and any adjournment in certified minutes.", "Determine when an indictment was voted and filed and whether the felony complaint was superseded.", "Compare the actual sequence with CPL 180.10 and related provisions; do not equate the preliminary-hearing right with the separate grand-jury notice right."], authorityStatus: "PENDING VERIFICATION", pattern: /preliminary hearing|felony hearing|180\.10|180\.30|prelim/i },
  { id: "suppression", title: "Potential suppression / statement-notice issues", category: "CPL Article 710 / constitutional search and seizure", whyFlagged: "References to police questioning, statements, searches, warrants, seizures, identification, or Miranda/Huntley procedures appear.", reviewSteps: ["Build a second-by-second encounter chronology from 911/CAD/BWC and certified minutes.", "Identify custody, interrogation, warnings, waiver, invocation, consent, warrant, probable cause, and seizure facts separately.", "Compare CPL 710.30 notices with the statements/identifications actually attributed to the accused.", "Review prior suppression orders and hearing scope; identify preserved issues and available remedies."], authorityStatus: "PENDING VERIFICATION", pattern: /miranda|huntley|mapp|dunaway|710\.30|search warrant|search|seizure|interrogat|custod|identification|photo array|lineup/i },
  { id: "justification", title: "Justification / defense-of-person lead", category: "Penal Law § 35.15", whyFlagged: "Materials contain references to self-defense, an initial attack, threats, defensive conduct, or injuries to either participant.", reviewSteps: ["Reconstruct sequence, imminence, perceived threat, force used, retreat applicability, and any statutory exceptions.", "Compare defendant statements, 911, BWC, photographs, medical records, and independent witnesses.", "Separate admissible evidence from allegations and attorney/client representations.", "Verify current Penal Law § 35.15 and controlling cases, including adverse authority."], authorityStatus: "PENDING VERIFICATION", pattern: /self.defen[cs]e|justification|attacked me first|defense of person|35\.15/i },
  { id: "medical_forensic", title: "Injury / medical / forensic proof reconciliation", category: "Elements, causation, foundation and expert proof", whyFlagged: "Medical, EMS, injury, forensic, toxicology, or photographic evidence is referenced.", reviewSteps: ["Map each claimed injury to exact anatomical location, date, source, and admissible exhibit.", "Compare contemporaneous observations with later statements and medical/EMS records.", "Check collection, testing, chain of custody, methods, expert disclosure, and alternative explanations.", "Do not infer a diagnosis, substance, loss of consciousness, or causation from a photograph or label alone."], authorityStatus: "PENDING VERIFICATION", pattern: /EMS|ambulance|medical|hospital|injur|forensic|toxicology|DNA|blood|photograph|bruise|scratch|loss of consciousness|stupor/i },
  { id: "digital_evidence", title: "Digital evidence / media completeness / provenance", category: "Authentication, completeness, chain of custody", whyFlagged: "Audio/video, body-camera, surveillance, metadata, digital exports, or media access logs are referenced.", reviewSteps: ["Inventory originals, native exports, hashes, file sizes, timestamps, time zones, and all versions.", "Reconcile evidence-system export lists against files actually delivered and accessible.", "Preserve original media; document playback failures, missing segments, transcoding, and clock offsets.", "Compare transcripts to recordings; automated transcripts are leads, not verbatim proof."], authorityStatus: "PENDING VERIFICATION", pattern: /Axon|body.?cam|body worn|surveillance|video|audio|recording|metadata|EXIF|hash|digital evidence|media/i },
  { id: "witness_investigation", title: "Witness / alternate-suspect / corroboration leads", category: "Investigation and favorable evidence", whyFlagged: "Witness, roommate, neighbor, dispatch, 911, or interview references appear.", reviewSteps: ["Identify each named or implied witness and the source/date of the reference.", "Check police canvass, interview logs, CAD/911, preservation, and disclosure records.", "Distinguish a blank form field from proof that no witness or investigation existed.", "Preserve leads without contacting represented parties or witnesses unlawfully."], authorityStatus: "PENDING VERIFICATION", pattern: /witness|roommate|neighbor|bystander|interview|canvass|911|CAD|dispatch|caller/i },
  { id: "element_sufficiency", title: "Charge elements / proof mapping", category: "Accusatory instrument and evidentiary sufficiency", whyFlagged: "The materials refer to offense elements, intent, causation, injury, or sufficiency. The operative counts and admissible proof must be mapped element by element.", reviewSteps: ["Obtain the operative felony complaint, indictment and any amendments; identify the exact counts and statutory versions.", "Map each statutory element to admissible evidence and identify elements supported only by inference or hearsay.", "Test identity, intent, causation, injury level, jurisdiction, date and venue separately.", "Distinguish facial sufficiency, trial sufficiency, grand-jury sufficiency and weight-of-evidence standards; verify the proper procedural vehicle."], authorityStatus: "PENDING VERIFICATION", pattern: /element|intent|knowingly|intentionally|causation|physical injury|serious physical injury|sufficien|mens rea/i },
  { id: "identity_alibi", title: "Identity / alibi / alternate-actor investigation", category: "Identification and defense investigation", whyFlagged: "The record refers to identification, lineup/photo-array procedures, alibi facts, another possible actor, or disputed presence.", reviewSteps: ["Identify every identification procedure, administrator, witness, instruction, confidence statement and source recording.", "Compare first descriptions with later identifications and all prior inconsistent statements.", "Investigate alibi and alternate-actor leads using objective timestamps, location records and independent witnesses.", "Verify CPL 710.30 notice, Wade procedure, constitutional standards and preservation."], authorityStatus: "PENDING VERIFICATION", pattern: /alibi|mistaken identity|wrong person|alternate actor|another person|photo array|lineup|identification|Wade hearing/i },
  { id: "hearsay_confrontation", title: "Hearsay / confrontation / testimonial-statement review", category: "Evidence law and Sixth Amendment", whyFlagged: "The materials reference out-of-court statements, reports, dispatch communications, or testimonial evidence.", reviewSteps: ["Identify each out-of-court assertion, declarant, purpose, hearsay exception and proposed trial use.", "Determine whether the statement is testimonial and whether the declarant is available for cross-examination.", "Separate machine-generated records from human assertions and assess foundation/business-record requirements.", "Verify current New York hearsay law, Crawford progeny, and any limiting instruction or redaction remedy."], authorityStatus: "PENDING VERIFICATION", pattern: /hearsay|Crawford|confrontation|testimonial|out.of.court|declarant|business record/i },
  { id: "expert_disclosure", title: "Expert disclosure / forensic reliability", category: "CPL 250.10 / 250.20 and evidentiary foundation", whyFlagged: "The materials reference expert opinions, forensic testing, late expert disclosure, or specialized conclusions.", reviewSteps: ["Obtain the expert notice, report, underlying data, bench notes, validation materials and disclosure/service proof.", "Compare the opinion actually offered with the disclosed opinion and the methods/data supplied.", "Check qualifications, reliability, fit, chain of custody, alternative explanations and prejudice from timing.", "Verify current CPL 250.10/.20 and the applicable remedy, including adjournment, preclusion or other sanction."], authorityStatus: "PENDING VERIFICATION", pattern: /expert|forensic|laboratory|lab report|250\.10|250\.20|late disclosure|expert notice|methodology/i },
  { id: "trial_preservation", title: "Trial rulings / preservation / appellate record", category: "CPL 330.30 / 470.05 and constitutional trial rights", whyFlagged: "The materials refer to objections, evidentiary rulings, jury instructions, juror selection, mistrial or trial motions.", reviewSteps: ["For each issue, record the exact objection, grounds, timing, ruling and transcript page.", "Review jury selection, Batson/J.E.B., Molineux/Ventimiglia, Sandoval, hearsay, expert foundation and charge requests where supported.", "Identify offers of proof, limiting instructions, curative instructions, mistrial motions and post-verdict motions.", "Determine preservation, standard of review, harmless-error analysis, prejudice and proportionate remedy."], authorityStatus: "PENDING VERIFICATION", pattern: /objection|preserv|jury charge|jury instruction|Batson|Molineux|Ventimiglia|Sandoval|mistrial|330\.30|470\.05/i },
  { id: "plea_bail_sentencing", title: "Plea / bail / sentencing / collateral-consequence review", category: "CPL Articles 220, 510, 520, 720 and sentencing provisions", whyFlagged: "The materials refer to plea negotiations, allocution, release conditions, sentencing, youthful-offender status, restitution or collateral consequences.", reviewSteps: ["Verify the exact plea offer, promises, waivers, allocution, court inquiry, counsel advice and any undisclosed favorable evidence.", "Review current bail/release orders, statutory eligibility, least-restrictive conditions and appellate bail history.", "Verify sentencing ranges, predicate status, mandatory surcharges, restitution proof, youthful-offender eligibility and collateral consequences.", "Do not compute a deadline or characterize a plea as involuntary without the complete record and current authority."], authorityStatus: "PENDING VERIFICATION", pattern: /plea|allocution|sentenc|restitution|youthful offender|\bYO\b|bail|remand|release condition|order of protection/i },

  { id: "jurisdiction_double_jeopardy", title: "Jurisdiction / venue / limitations / double jeopardy", category: "Constitutional and statutory bars", whyFlagged: "The materials refer to jurisdiction, venue, time bars, prior prosecution, or a related proceeding.", reviewSteps: ["Verify territorial jurisdiction, proper county/venue, commencement date and any applicable limitations period.", "Identify prior prosecutions, dismissals, pleas, judgments or other proceedings involving the same conduct.", "Compare statutory elements and constitutional protections against multiple prosecutions or punishments.", "Verify current statutes, constitutional provisions, procedural vehicle, preservation and remedy."], authorityStatus: "PENDING VERIFICATION", pattern: /jurisdiction|venue|statute of limitations|time.barred|double jeopardy|former jeopardy|prior prosecution|same offense/i },
  { id: "postconviction_appeal", title: "Post-verdict / direct appeal / CPL 440 / federal habeas preservation", category: "CPL Articles 330, 440, 450, 470 and 28 U.S.C. § 2254", whyFlagged: "The materials refer to post-verdict motions, appeal, collateral review, ineffective assistance or federal habeas.", reviewSteps: ["Preserve certified minutes, exhibits, orders, objections, offers of proof and a complete record.", "Track CPL 330.30, 440.10/.20/.30, 450 and 470 procedural vehicles and current deadlines from verified trigger dates.", "Separate record-based direct-appeal issues from extra-record CPL 440 claims and assess prior-motion bars.", "For federal habeas, assess exhaustion, procedural default, cause/prejudice, AEDPA deference, limitations and certificate-of-appealability requirements."], authorityStatus: "PENDING VERIFICATION", pattern: /330\.30|440\.10|440\.20|440\.30|450\.|470\.|2254|habeas|appeal|collateral review|ineffective assistance/i },

];

export function spotLegalIssueLeads(files: AuditSourceFile[]): AuditIssue[] {
  return ISSUE_RULES.map((rule) => {
    const matchingFiles = files
      .filter((file) => rule.pattern.test(`${file.name}\n${file.text ?? ""}`))
      .map((file) => ({ fileId: file.id, fileName: file.name }));
    const { pattern: _pattern, ...issue } = rule;
    return {
      ...issue,
      matchingFiles,
      triggered: matchingFiles.length > 0,
      whyFlagged: matchingFiles.length
        ? issue.whyFlagged
        : `Baseline review category: no keyword match was found in extracted text. Manually inspect the complete record; absence of a keyword is not proof that the issue is absent.`,
    };
  });
}

export function buildAuditReport(input: {
  files: AuditSourceFile[];
  claims: AuditClaim[];
  chunkCount: number;
  aiExtraction: AuditReport["coverage"]["aiExtraction"];
}): AuditReport {
  const { files, claims } = input;
  const readable = files.filter((file) => Boolean(file.text?.trim()));
  const gaps = files
    .filter((file) => !file.text?.trim() || file.status !== "ready")
    .map((file) => ({
      fileId: file.id,
      fileName: file.name,
      status: file.status,
      reason: file.error ?? (!file.text?.trim() ? "No extracted text or transcript is available." : "File is not marked ready."),
    }));
  const duplicateMap = new Map<string, AuditSourceFile[]>();
  for (const file of readable) {
    const normalized = normalizeQuote(file.text ?? "");
    if (normalized.length < 40) continue;
    duplicateMap.set(normalized, [...(duplicateMap.get(normalized) ?? []), file]);
  }
  const duplicateTextGroups = [...duplicateMap.values()]
    .filter((group) => group.length > 1)
    .map((group) => ({ fileIds: group.map((f) => f.id), fileNames: group.map((f) => f.name) }));
  const textCharacters = readable.reduce((sum, file) => sum + (file.text?.length ?? 0), 0);
  return {
    version: 1,
    generatedAt: new Date().toISOString(),
    coverage: {
      totalFiles: files.length,
      readableFiles: readable.length,
      unreadableFiles: files.length - readable.length,
      textCharacters,
      claimCount: claims.length,
      chunkCount: input.chunkCount,
      aiExtraction: input.aiExtraction,
    },
    gaps,
    duplicateTextGroups,
    contradictions: findContradictionCandidates(claims),
    timeline: extractTimeline(readable),
    legalIssueLeads: spotLegalIssueLeads(files),
    limitations: [
      "This is an issue-spotting and evidence-reconciliation aid, not a legal conclusion or filing-ready opinion.",
      "A contradiction candidate is not proof that a witness lied; verify that sources address the same event, time frame, question, and context.",
      "Model-extracted claims are retained only when their quoted text can be located in the source chunk. Human review is still required.",
      "Legal authorities, statutory versions, deadlines, procedural posture, preservation, harmless error, and remedies remain PENDING VERIFICATION until checked against current primary sources and the court record.",
      "A date or time appearing in a source is not a verified event date or a deadline. No speedy-trial or filing deadline is calculated here.",
      "Scanned-image OCR, handwriting recognition, forensic media analysis, and speaker identification are not performed by this report.",
    ],
  };
}
