/**
 * NY criminal practice calculators/checklists (clean-room, deterministic).
 * These are arithmetic and completeness aids only. They do not decide
 * CPL 245 compliance, certificate-of-compliance propriety, or CPL 30.30
 * chargeability — a human must classify every period and verify the
 * current statute. Not legal advice.
 */

export type Cpl245Item = { id: string; label: string; prompt: string };
export const CPL245_CHECKLIST: Cpl245Item[] = [
  { id: "statements", label: "Defendant statements", prompt: "Written/recorded/oral statements and notice of intent to offer" },
  { id: "co-defendant", label: "Co-defendant statements", prompt: "Statements of co-defendants the People intend to offer" },
  { id: "witness-statements", label: "Witness statements", prompt: "Statements by persons with relevant information, incl. police reports/notes" },
  { id: "transcripts", label: "Transcripts / recordings", prompt: "Grand jury, hearing, 911, bodycam/dashcam and other recordings + transcripts" },
  { id: "expert", label: "Expert material", prompt: "Expert reports, CVs, proficiency and underlying data" },
  { id: "scientific", label: "Scientific / lab", prompt: "Lab reports, bench notes, chain of custody, calibration/maintenance" },
  { id: "photos-video", label: "Photos / video / surveillance", prompt: "Photographs, video, surveillance and identification procedure material" },
  { id: "identification", label: "Identification procedures", prompt: "Lineup/photo-array records, fillers, administrator notes" },
  { id: "search-seizure", label: "Search / seizure", prompt: "Warrants, applications, returns, inventory and property vouchers" },
  { id: "brady-giglio", label: "Brady / Giglio / impeachment", prompt: "Exculpatory and impeachment material, incl. officer credibility files subject to disclosure" },
  { id: "benefits", label: "Witness benefits", prompt: "Promises, rewards, inducements, cooperation agreements" },
  { id: "criminal-history", label: "Criminal history", prompt: "Defendant and witness criminal-history records subject to disclosure" },
  { id: "electronic", label: "Electronic evidence", prompt: "Phone/computer extractions, location records, metadata and audit trails" },
  { id: "tangible", label: "Tangible property", prompt: "Property obtained from defendant / intended exhibits, inspection access" },
  { id: "coc", label: "Certificate of compliance", prompt: "COC filed, supplemental COCs, and statement of readiness dates" },
];

export type Cpl245Status = "received" | "missing" | "na" | "unknown";
export function evaluateCpl245(statuses: Record<string, Cpl245Status>) {
  const rows = CPL245_CHECKLIST.map((item) => ({ ...item, status: statuses[item.id] ?? "unknown" as Cpl245Status }));
  const missing = rows.filter((r) => r.status === "missing");
  const unknown = rows.filter((r) => r.status === "unknown");
  return {
    rows, missing, unknown,
    received: rows.filter((r) => r.status === "received").length,
    complete: missing.length === 0 && unknown.length === 0,
    warning: missing.length || unknown.length
      ? "Checklist is not complete. Silence/unknown is not compliance; demand missing items in writing and verify CPL 245.20/245.50 current text."
      : "Every checklist row is marked received or N/A. This does not prove a proper COC — verify against the disclosure log and current statute.",
  };
}

export type ChargeLevel = "felony" | "class_a_misdemeanor" | "class_b_misdemeanor" | "violation";
export const CPL3030_LIMIT_DAYS: Record<ChargeLevel, number> = {
  felony: 182, // six months, expressed as days for arithmetic only
  class_a_misdemeanor: 90,
  class_b_misdemeanor: 60,
  violation: 30,
};
export type AdjournmentPeriod = {
  start: string; end: string; chargeable: boolean; reason: string;
};
function daysBetween(start: string, end: string): number {
  const a = Date.parse(`${start}T00:00:00Z`), b = Date.parse(`${end}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error(`Invalid date in period ${start} to ${end}`);
  const d = Math.round((b - a) / 86400000);
  if (d < 0) throw new Error(`Period ends before it starts: ${start} to ${end}`);
  return d;
}
export function calculate3030(level: ChargeLevel, periods: AdjournmentPeriod[]) {
  const rows = periods.map((p) => ({ ...p, days: daysBetween(p.start, p.end) }));
  const chargeableDays = rows.filter((r) => r.chargeable).reduce((a, r) => a + r.days, 0);
  const excludedDays = rows.filter((r) => !r.chargeable).reduce((a, r) => a + r.days, 0);
  const limitDays = CPL3030_LIMIT_DAYS[level];
  return {
    rows, chargeableDays, excludedDays, limitDays,
    remainingDays: limitDays - chargeableDays,
    overLimit: chargeableDays > limitDays,
    warning: "Arithmetic only on your chargeable/excluded classifications. CPL 30.30(4) exclusions, COC validity, readiness, and month-counting must be verified period by period; this is not a dismissal determination.",
  };
}
export function parse3030Periods(text: string): AdjournmentPeriod[] {
  return text.split(/\n/).map((l) => l.trim()).filter(Boolean).map((line, i) => {
    const [start, end, flag, ...rest] = line.split(",").map((x) => x.trim());
    if (!start || !end || !["chargeable", "excluded"].includes((flag ?? "").toLowerCase())) {
      throw new Error(`Line ${i + 1}: use YYYY-MM-DD,YYYY-MM-DD,chargeable|excluded,reason`);
    }
    return { start, end, chargeable: flag.toLowerCase() === "chargeable", reason: rest.join(", ") };
  });
}
