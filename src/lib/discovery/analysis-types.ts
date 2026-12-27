/** Shared types for discovery/minutes analysis (PR2, stacked on PR #68). Pure module. */
import type { FindingSeverity, FindingSource } from "./types";

export type DocClass = "discovery" | "minutes" | "grand_jury_minutes";

export type DefenseCategory =
  | "missing_elements"
  | "identification"
  | "search_seizure"
  | "statements_miranda"
  | "speedy_trial"
  | "discovery_violation"
  | "alibi"
  | "justification"
  | "entrapment"
  | "grand_jury"
  | "brady_rosario"
  | "preservation"
  | "confrontation_hearsay"
  | "newly_discovered";

export type FindingCategory = DefenseCategory | "discrepancy" | "minutes" | "timeline" | "missing_records";

export type Strength = "strong_lead" | "moderate_lead" | "weak_lead" | "needs_verification";

export type Authority = {
  kind: "case" | "statute" | "constitution";
  citation: string;
  court: string | null;
  year: number | null;
  holding: string;
  /** binding = NY Court of Appeals, or Appellate Division 3rd Dept (Broome County). */
  weight: "binding" | "persuasive";
  verified: boolean;
  sourceUrl: string | null;
  /** How this authority maps to the facts found in the discovery. */
  mapping: string;
};

export type AnalysisFinding = {
  id: string;
  category: FindingCategory;
  severity: FindingSeverity;
  strength: Strength;
  title: string;
  explanation: string;
  /** Exact quotes from ingested text. A finding with no source is never emitted. */
  sources: FindingSource[];
  /** What a human still has to verify before relying on this. */
  verify: string[];
  authorities: Authority[];
  origin: "deterministic" | "model";
};

export type AnalysisResult = {
  findings: AnalysisFinding[];
  timeline: { date: string; time: string | null; fileName: string; locator: string; quote: string }[];
  modelStatus: "used" | "no_key" | "error";
  modelNote: string;
  jurisdiction: string;
  analyzedFiles: number;
  generatedAt: string;
};
