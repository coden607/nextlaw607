import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  WIZARD_STEPS,
  UPLOAD_LIMITS,
  classifyDocClass,
  dedupeKey,
  formatBytes,
  isArchiveFile,
  overallProgress,
  shouldAutoAnalyze,
} from "./wizard.ts";
import { MAX_FILE_BYTES, MAX_SET_BYTES } from "./types.ts";

describe("WIZARD_STEPS", () => {
  it("walks source -> add -> review -> process -> report with help text", () => {
    assert.deepEqual(
      WIZARD_STEPS.map((s) => s.id),
      ["source", "add", "review", "process", "report"],
    );
    for (const step of WIZARD_STEPS) {
      assert.ok(step.label.length > 0);
      assert.ok(step.help.length > 0);
    }
  });
});

describe("classifyDocClass", () => {
  it("detects grand jury minutes in common namings", () => {
    assert.equal(classifyDocClass("grand-jury-minutes.pdf"), "grand_jury_minutes");
    assert.equal(classifyDocClass("Grand_Jury_Transcript_2026-01-05.pdf"), "grand_jury_minutes");
    assert.equal(classifyDocClass("discovery/grand jury/testimony.mp3"), "grand_jury_minutes");
    assert.equal(classifyDocClass("GJ-minutes.txt"), "grand_jury_minutes");
  });

  it("detects court minutes and hearing transcripts", () => {
    assert.equal(classifyDocClass("suppression-minutes.pdf"), "minutes");
    assert.equal(classifyDocClass("Plea Minutes 12-01-26.pdf"), "minutes");
    assert.equal(classifyDocClass("hearing-transcript.docx"), "minutes");
    assert.equal(classifyDocClass("trial transcript day 2.pdf"), "minutes");
  });

  it("detects motions and briefs", () => {
    assert.equal(classifyDocClass("Blanford_Perfected_Final_Motion.docx"), "motion");
    assert.equal(classifyDocClass("omnibus-motion.pdf"), "motion");
    assert.equal(classifyDocClass("memorandum of law.docx"), "motion");
  });

  it("defaults everything else to discovery", () => {
    assert.equal(classifyDocClass("arrest-report.pdf"), "discovery");
    assert.equal(classifyDocClass("bodycam-2026-01-01.mp4"), "discovery");
    assert.equal(classifyDocClass("lab-results.pdf"), "discovery");
    // A bare "transcript" (e.g. of a recorded call) is not court minutes.
    assert.equal(classifyDocClass("jail-call-transcript.txt"), "discovery");
  });
});

describe("isArchiveFile", () => {
  it("recognizes archives case-insensitively", () => {
    assert.equal(isArchiveFile("discovery.zip"), true);
    assert.equal(isArchiveFile("DISCOVERY.ZIP"), true);
    assert.equal(isArchiveFile("bundle.tar.gz"), true);
    assert.equal(isArchiveFile("report.pdf"), false);
    assert.equal(isArchiveFile("zipper.txt"), false);
  });
});

describe("overallProgress", () => {
  it("is chunk-weighted across the queue", () => {
    const progress = overallProgress([
      { uploadedChunks: 5, totalChunks: 5, status: "done" },
      { uploadedChunks: 1, totalChunks: 5, status: "uploading" },
    ]);
    assert.deepEqual(progress, { percent: 60, done: 1, failed: 0, total: 2 });
  });

  it("reaches 100% when everything is terminal, counting failures", () => {
    const progress = overallProgress([
      { uploadedChunks: 2, totalChunks: 2, status: "ready" },
      { uploadedChunks: 0, totalChunks: 4, status: "failed" },
    ]);
    assert.deepEqual(progress, { percent: 100, done: 1, failed: 1, total: 2 });
  });

  it("handles an empty queue and chunk-less items", () => {
    assert.deepEqual(overallProgress([]), { percent: 0, done: 0, failed: 0, total: 0 });
    assert.equal(
      overallProgress([
        { uploadedChunks: 0, totalChunks: 0, status: "done" },
        { uploadedChunks: 0, totalChunks: 0, status: "queued" },
      ]).percent,
      50,
    );
  });

  it("clamps over-reported chunks", () => {
    assert.equal(
      overallProgress([{ uploadedChunks: 99, totalChunks: 4, status: "uploading" }]).percent,
      100,
    );
  });
});

describe("dedupeKey", () => {
  it("prefers the content hash over the name", () => {
    assert.equal(dedupeKey("a.pdf", 10, "ABC123"), dedupeKey("renamed.pdf", 999, "abc123"));
    assert.notEqual(dedupeKey("a.pdf", 10, "abc"), dedupeKey("a.pdf", 10, "def"));
  });

  it("falls back to normalized basename + size", () => {
    assert.equal(
      dedupeKey("folder/Arrest Report.PDF", 1234),
      dedupeKey("Arrest  Report.pdf", 1234),
    );
    assert.notEqual(dedupeKey("a.pdf", 1), dedupeKey("a.pdf", 2));
    assert.notEqual(dedupeKey("a.pdf", 1), dedupeKey("b.pdf", 1));
  });
});

describe("shouldAutoAnalyze", () => {
  it("fires once something is done and nothing is in flight", () => {
    assert.equal(shouldAutoAnalyze(["done"]), true);
    assert.equal(shouldAutoAnalyze(["ready", "failed"]), true);
    assert.equal(shouldAutoAnalyze([{ status: "done" }, { status: "failed" }]), true);
  });

  it("waits while anything is queued, uploading, or processing", () => {
    assert.equal(shouldAutoAnalyze(["done", "queued"]), false);
    assert.equal(shouldAutoAnalyze(["done", "uploading"]), false);
    assert.equal(shouldAutoAnalyze(["done", "processing"]), false);
  });

  it("does not fire with no successes", () => {
    assert.equal(shouldAutoAnalyze([]), false);
    assert.equal(shouldAutoAnalyze(["failed"]), false);
    assert.equal(shouldAutoAnalyze(["queued"]), false);
  });
});

describe("formatBytes + UPLOAD_LIMITS", () => {
  it("formats human sizes", () => {
    assert.equal(formatBytes(0), "0 B");
    assert.equal(formatBytes(512), "512 B");
    assert.equal(formatBytes(1536), "1.5 KB");
    assert.equal(formatBytes(MAX_FILE_BYTES), "200 MB");
    assert.equal(formatBytes(MAX_SET_BYTES), "1 GB");
  });

  it("derives limit summary strings from the types constants", () => {
    assert.equal(UPLOAD_LIMITS.maxFileBytes, MAX_FILE_BYTES);
    assert.equal(UPLOAD_LIMITS.maxSetBytes, MAX_SET_BYTES);
    assert.ok(UPLOAD_LIMITS.summary.some((line) => line.includes("200 MB")));
    assert.ok(UPLOAD_LIMITS.summary.some((line) => line.includes("1 GB")));
    assert.ok(UPLOAD_LIMITS.summary.some((line) => line.includes(".pdf")));
  });
});
