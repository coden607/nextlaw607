import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildAuditReport,
  chunkDiscoveryText,
  extractTimeline,
  findContradictionCandidates,
  spotLegalIssueLeads,
  validateExtractedClaims,
  type AuditClaim,
  type AuditSourceFile,
} from "./audit.ts";

describe("discovery audit primitives", () => {
  it("chunks source text without losing its page locator", () => {
    const chunks = chunkDiscoveryText("", [
      { start: null, end: null, page: 4, text: "A".repeat(700) },
      { start: null, end: null, page: 5, text: "B".repeat(700) },
    ], 600);
    assert.equal(chunks.length, 4);
    assert.equal(chunks[0].locator, "p. 4");
    assert.equal(chunks[1].locator, "p. 4");
    assert.equal(chunks[2].locator, "p. 5");
    assert.equal(chunks[0].text.length, 600);
    assert.equal(chunks[1].text.length, 100);
  });

  it("maps claims to the exact page when one chunk contains multiple pages", () => {
    const chunks = chunkDiscoveryText("", [
      { start: null, end: null, page: 4, text: "The first page describes the initial contact." },
      { start: null, end: null, page: 5, text: "Officer Park arrived at 22:09." },
    ], 2_000);
    assert.equal(chunks.length, 1);
    assert.equal(chunks[0].locator, "multiple source locators");
    const claims = validateExtractedClaims(
      { claims: [{ event: "response", subject: "officer park", attribute: "arrival_time", value: "22:09", quote: "Officer Park arrived at 22:09.", confidence: "high" }] },
      chunks[0].text,
      { fileId: "f1", fileName: "CAD.pdf", chunkIndex: 0, locator: chunks[0].locator, sourceSegments: chunks[0].sourceSegments },
    );
    assert.equal(claims[0].locator, "p. 5");
  });

  it("rejects invented or altered quotations from model output", () => {
    const valid = validateExtractedClaims(
      { claims: [
        { event: "incident", subject: "complainant", attribute: "consciousness", value: "lost consciousness", quote: "She lost consciousness for a short time.", confidence: "high" },
        { event: "incident", subject: "officer", attribute: "arrival_time", value: "22:09", quote: "Officer arrived at 22:09.", confidence: "medium" },
        { event: "incident", subject: "witness", attribute: "location", value: "Main Street", quote: "The witness was at Pine Street.", confidence: "high" },
      ] },
      "She lost consciousness for a short time. Officer arrived at 22:09.",
      { fileId: "f1", fileName: "report.txt", chunkIndex: 0, locator: "p. 2" },
    );
    assert.equal(valid.length, 2);
    assert.equal(valid[0].locator, "p. 2");
    assert.equal(valid[1].fileId, "f1");
  });

  it("flags only cross-file disagreements for the same normalized event, subject and attribute", () => {
    const base = {
      event: "initial police response",
      subject: "officer park",
      attribute: "arrival_time",
      quote: "Officer Park arrived at the scene at 22:09.",
      locator: "p. 1",
      confidence: "high" as const,
      chunkIndex: 0,
    };
    const claims: AuditClaim[] = [
      { ...base, fileId: "a", fileName: "CAD.txt", value: "22:09" },
      { ...base, fileId: "b", fileName: "BWC transcript.txt", value: "22:17", quote: "Officer Park arrived at the scene at 22:17." },
      { ...base, fileId: "a", fileName: "CAD.txt", value: "22:09" },
    ];
    const findings = findContradictionCandidates(claims);
    assert.equal(findings.length, 1);
    assert.equal(findings[0].sources.length, 3);
    assert.equal(findings[0].status, "candidate_for_human_review");
    assert.equal(findContradictionCandidates([claims[0]]).length, 0);
  });

  it("extracts explicit valid dates and leaves unstated times null", () => {
    const files: AuditSourceFile[] = [{
      id: "f1", name: "minutes.txt", kind: "document", sizeBytes: 10, status: "ready", error: null,
      text: "March 19, 2026",
      segments: [
        { start: null, end: null, page: 3, text: "The notice was sent March 19, 2026 at 9:15 AM." },
        { start: null, end: null, page: 4, text: "The date 02/31/2026 is invalid." },
      ],
    }];
    const timeline = extractTimeline(files);
    assert.equal(timeline.length, 1);
    assert.equal(timeline[0].date, "2026-03-19");
    assert.equal(timeline[0].time, "9:15 AM");
    assert.equal(timeline[0].locator, "p. 3");
  });

  it("spots relevant procedural issue leads without claiming a violation", () => {
    const files: AuditSourceFile[] = [{
      id: "f1", name: "GJ notice.pdf", kind: "document", sizeBytes: 100, status: "ready", error: null,
      text: "Grand Jury notice and certificate of compliance. Preliminary hearing request.",
      segments: [],
    }];
    const issues = spotLegalIssueLeads(files);
    assert.ok(issues.some((issue) => issue.id === "grand_jury"));
    assert.ok(issues.some((issue) => issue.id === "article_245"));
    assert.ok(issues.some((issue) => issue.id === "preliminary_hearing"));
    assert.ok(issues.every((issue) => issue.authorityStatus === "PENDING VERIFICATION"));
    assert.ok(issues.some((issue) => !issue.triggered), "baseline categories remain visible without keyword hits");
  });

  it("covers additional identity, hearsay, expert, trial and plea defense leads", () => {
    const files: AuditSourceFile[] = [{
      id: "f2", name: "trial notes.txt", kind: "document", sizeBytes: 100, status: "ready", error: null,
      text: "Alibi and photo array identification. Crawford hearsay objection. Expert disclosure and jury charge preservation. Plea allocution and bail.",
      segments: [],
    }];
    const ids = spotLegalIssueLeads(files).map((issue) => issue.id);
    for (const id of ["identity_alibi", "hearsay_confrontation", "expert_disclosure", "trial_preservation", "plea_bail_sentencing"]) {
      assert.ok(ids.includes(id), `expected issue lead ${id}`);
    }
  });

  it("reports unreadable files and explicitly states analysis limitations", () => {
    const report = buildAuditReport({
      files: [
        { id: "f1", name: "scan.pdf", kind: "document", sizeBytes: 20, status: "failed", error: "OCR unavailable", text: "", segments: [] },
        { id: "f2", name: "notes.txt", kind: "document", sizeBytes: 20, status: "ready", error: null, text: "March 19, 2026", segments: [{ start: null, end: null, page: null, text: "March 19, 2026" }] },
      ],
      claims: [],
      chunkCount: 1,
      aiExtraction: "unavailable",
    });
    assert.equal(report.coverage.totalFiles, 2);
    assert.equal(report.coverage.unreadableFiles, 1);
    assert.equal(report.gaps[0].reason, "OCR unavailable");
    assert.ok(report.limitations.some((line) => line.includes("No speedy-trial")));
  });
});
