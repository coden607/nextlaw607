import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  base64ByteLength,
  chunkCountForSize,
  isPlausibleChunkBase64,
  isValidChunkIndex,
  joinChunks,
} from "./chunk.ts";
import { CHUNK_BYTES } from "./types.ts";

describe("chunkCountForSize", () => {
  it("counts whole and partial final chunks", () => {
    assert.equal(chunkCountForSize(0), 0);
    assert.equal(chunkCountForSize(1), 1);
    assert.equal(chunkCountForSize(CHUNK_BYTES), 1);
    assert.equal(chunkCountForSize(CHUNK_BYTES + 1), 2);
    assert.equal(chunkCountForSize(CHUNK_BYTES * 3), 3);
  });
});

describe("isValidChunkIndex", () => {
  it("accepts only in-range integer indexes", () => {
    assert.equal(isValidChunkIndex(0, 3), true);
    assert.equal(isValidChunkIndex(2, 3), true);
    assert.equal(isValidChunkIndex(3, 3), false);
    assert.equal(isValidChunkIndex(-1, 3), false);
    assert.equal(isValidChunkIndex(0, 0), false);
    assert.equal(isValidChunkIndex(0.5, 3), false);
  });
});

describe("isPlausibleChunkBase64", () => {
  it("rejects empty, over-long and non-base64 bodies", () => {
    assert.equal(isPlausibleChunkBase64("aGVsbG8="), true);
    assert.equal(isPlausibleChunkBase64(""), false);
    assert.equal(isPlausibleChunkBase64("not base64!"), false);
    assert.equal(isPlausibleChunkBase64("x".repeat(10_000_000)), false);
  });
});

describe("joinChunks", () => {
  it("concatenates in index order and rejects gaps", () => {
    // "hello world" split into 3-byte slices — each slice's base64 has no
    // mid-string padding, which is exactly the CHUNK_BYTES invariant.
    const joined = joinChunks([
      { idx: 2, chunkBase64: "d29y" },
      { idx: 0, chunkBase64: "aGVs" },
      { idx: 3, chunkBase64: "bGQ=" },
      { idx: 1, chunkBase64: "bG8g" },
    ]);
    assert.equal(Buffer.from(joined, "base64").toString("utf8"), "hello world");
    assert.throws(
      () =>
        joinChunks([
          { idx: 0, chunkBase64: "aGVs" },
          { idx: 2, chunkBase64: "d29y" },
        ]),
      /missing chunk 1/,
    );
  });

  it("round-trips a 5 MB buffer through 1.5 MiB slices", () => {
    const original = Buffer.alloc(5 * 1024 * 1024);
    for (let i = 0; i < original.length; i += 1) original[i] = i % 251;
    const chunks: { idx: number; chunkBase64: string }[] = [];
    for (let off = 0, idx = 0; off < original.length; off += CHUNK_BYTES, idx += 1) {
      const slice = original.subarray(off, off + CHUNK_BYTES);
      assert.equal(slice.length % 3 === 0 || off + CHUNK_BYTES >= original.length, true);
      chunks.push({ idx, chunkBase64: slice.toString("base64") });
    }
    assert.equal(chunks.length, chunkCountForSize(original.length));
    const joined = joinChunks(chunks);
    const decoded = Buffer.from(joined, "base64");
    assert.equal(decoded.equals(original), true);
    assert.equal(base64ByteLength(joined), original.length);
  });
});
