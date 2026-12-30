/**
 * Document deep-review (clean-room, deterministic): key terms, obligations,
 * money/dates, and red-flag clauses extracted from the user's own pasted or
 * uploaded document text. Inspired by generic contract-review feature lists;
 * no third-party code or content. Signals only — not legal advice, and a
 * missing flag does not prove a clause is safe.
 */
export interface DocReview {
  definedTerms: string[];
  obligations: string[];
  money: string[];
  dates: string[];
  redFlags: { term: string; context: string }[];
}
const RED_FLAGS = [
  "waive", "waiver", "indemnif", "arbitration", "confession of judgment",
  "consent to search", "plead guilty", "forfeit", "liquidated damages",
  "automatic renewal", "unlimited liability", "hold harmless", "release of all claims",
  "non-disparagement", "confidentiality", "termination fee", "acceleration",
];
function sentences(text: string): string[] {
  return text.replace(/\s+/g, " ").split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
}
export function reviewDocument(text: string): DocReview {
  const clean = text ?? "";
  const defined = new Set<string>();
  for (const m of clean.matchAll(/[“"]([A-Z][A-Za-z0-9 /&-]{1,60})[”"]/g)) defined.add(m[1].trim());
  for (const m of clean.matchAll(/\bthe\s+([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+){0,3})\s+means\b/g)) defined.add(m[1].trim());
  const sents = sentences(clean);
  const obligations = sents.filter((s) => /\b(shall|must|agrees to|required to|obligated)\b/i.test(s)).slice(0, 25);
  const money = [...new Set([...clean.matchAll(/\$[\d,]+(?:\.\d{2})?/g)].map((m) => m[0]))].slice(0, 25);
  const dates = [...new Set([...clean.matchAll(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4}\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g)].map((m) => m[0]))].slice(0, 25);
  const redFlags: DocReview["redFlags"] = [];
  for (const term of RED_FLAGS) {
    const hit = sents.find((s) => s.toLowerCase().includes(term));
    if (hit) redFlags.push({ term, context: hit.slice(0, 240) });
  }
  return { definedTerms: [...defined].slice(0, 40), obligations, money, dates, redFlags };
}
