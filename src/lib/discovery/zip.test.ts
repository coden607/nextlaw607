import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import {
  ZIP_LIMITS,
  entryDataOffset,
  parseZipEntries,
  validateZipEntries,
  type ZipEntry,
} from "./zip.ts";

type FixtureEntry = {
  name: string;
  data?: Buffer;
  method?: number;
  flags?: number;
  /** Override the uncompressed size written to the central directory. */
  sizeOverride?: number;
};

/** Build a minimal but well-formed ZIP (local headers + central directory + EOCD). */
function buildZip(fixtures: FixtureEntry[]): Uint8Array {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const fixture of fixtures) {
    const name = Buffer.from(fixture.name, "utf8");
    const data = fixture.data ?? Buffer.alloc(0);
    const method = fixture.method ?? 0;
    const flags = fixture.flags ?? 0;
    const compressed = method === 8 ? deflateRawSync(data) : data;
    const size = fixture.sizeOverride ?? data.length;

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(flags, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(size, 22);
    local.writeUInt16LE(name.length, 26);
    localParts.push(local, name, compressed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4); // version made by
    central.writeUInt16LE(20, 6); // version needed
    central.writeUInt16LE(flags, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(size, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, name);

    offset += local.length + name.length + compressed.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(fixtures.length, 8);
  eocd.writeUInt16LE(fixtures.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);

  return new Uint8Array(Buffer.concat([...localParts, centralDir, eocd]));
}

describe("parseZipEntries", () => {
  it("parses stored and deflated entries with sizes and offsets", () => {
    const stored = Buffer.from("arrest report text", "utf8");
    const deflated = Buffer.from("minutes ".repeat(200), "utf8");
    const bytes = buildZip([
      { name: "arrest-report.txt", data: stored, method: 0 },
      { name: "minutes/hearing.txt", data: deflated, method: 8 },
    ]);

    const entries = parseZipEntries(bytes);
    assert.equal(entries.length, 2);
    assert.equal(entries[0].name, "arrest-report.txt");
    assert.equal(entries[0].method, 0);
    assert.equal(entries[0].size, stored.length);
    assert.equal(entries[0].compressedSize, stored.length);
    assert.equal(entries[0].localHeaderOffset, 0);
    assert.equal(entries[1].name, "minutes/hearing.txt");
    assert.equal(entries[1].method, 8);
    assert.equal(entries[1].size, deflated.length);
    assert.ok(entries[1].compressedSize < deflated.length);
    assert.ok(entries[1].localHeaderOffset > 0);
  });

  it("entryDataOffset points at the entry's data", () => {
    const stored = Buffer.from("hello discovery", "utf8");
    const deflated = Buffer.from("grand jury ".repeat(100), "utf8");
    const bytes = buildZip([
      { name: "a.txt", data: stored, method: 0 },
      { name: "b.txt", data: deflated, method: 8 },
    ]);
    const [a, b] = parseZipEntries(bytes);

    const aStart = entryDataOffset(bytes, a);
    assert.equal(
      Buffer.from(bytes.subarray(aStart, aStart + a.compressedSize)).toString("utf8"),
      "hello discovery",
    );
    const bStart = entryDataOffset(bytes, b);
    assert.equal(
      inflateRawSync(bytes.subarray(bStart, bStart + b.compressedSize)).toString("utf8"),
      deflated.toString("utf8"),
    );
  });

  it("throws plain errors on malformed input", () => {
    assert.throws(() => parseZipEntries(new Uint8Array(0)), /too small/);
    assert.throws(
      () => parseZipEntries(new Uint8Array(Buffer.from("not a zip at all, just text padding"))),
      /end of central directory not found/,
    );
    const truncated = buildZip([{ name: "a.txt", data: Buffer.from("x") }]).subarray(0, 40);
    assert.throws(() => parseZipEntries(truncated), /Not a ZIP|Malformed/);
  });
});

describe("validateZipEntries", () => {
  it("keeps real files and skips directories and __MACOSX noise", () => {
    const bytes = buildZip([
      { name: "minutes/", data: Buffer.alloc(0) },
      { name: "__MACOSX/._arrest-report.txt", data: Buffer.from("junk") },
      { name: "arrest-report.txt", data: Buffer.from("real") },
      { name: "minutes/hearing.txt", data: Buffer.from("real too") },
    ]);
    const kept = validateZipEntries(parseZipEntries(bytes));
    assert.deepEqual(
      kept.map((e) => e.name),
      ["arrest-report.txt", "minutes/hearing.txt"],
    );
  });

  it("rejects zip-slip names: traversal, absolute, drive letter, backslash", () => {
    for (const name of [
      "../evil.txt",
      "minutes/../../evil.txt",
      "/etc/passwd",
      "C:/evil.txt",
      "C:\\evil.txt",
      "..\\evil.txt",
      "minutes\\..\\evil.txt",
    ]) {
      const bytes = buildZip([{ name, data: Buffer.from("x") }]);
      assert.throws(
        () => validateZipEntries(parseZipEntries(bytes)),
        /Unsafe ZIP entry name/,
        name,
      );
    }
  });

  it("rejects encrypted entries and unsupported methods", () => {
    const encrypted = buildZip([{ name: "a.txt", data: Buffer.from("x"), flags: 0x0001 }]);
    assert.throws(() => validateZipEntries(parseZipEntries(encrypted)), /encrypted/);

    const bzip2 = buildZip([{ name: "a.txt", data: Buffer.from("x"), method: 12 }]);
    assert.throws(() => validateZipEntries(parseZipEntries(bzip2)), /unsupported compression/);
  });

  it("enforces entry-count, per-entry, and total-size caps", () => {
    assert.equal(ZIP_LIMITS.maxEntries, 500);
    assert.equal(ZIP_LIMITS.maxEntryBytes, 200 * 1024 * 1024);
    assert.equal(ZIP_LIMITS.maxTotalUncompressedBytes, 1024 * 1024 * 1024);

    const fake = (over: Partial<ZipEntry>): ZipEntry => ({
      name: "a.txt",
      method: 0,
      compressedSize: 1,
      size: 1,
      localHeaderOffset: 0,
      flags: 0,
      ...over,
    });

    const many = Array.from({ length: ZIP_LIMITS.maxEntries + 1 }, (_, i) =>
      fake({ name: `f${i}.txt` }),
    );
    assert.throws(() => validateZipEntries(many), /limit is 500/);

    assert.throws(
      () => validateZipEntries([fake({ size: ZIP_LIMITS.maxEntryBytes + 1 })]),
      /per-file limit/,
    );

    // Six 200 MB entries each pass the per-entry cap but bust the 1 GB total.
    const total = Array.from({ length: 6 }, (_, i) =>
      fake({ name: `big${i}.bin`, size: ZIP_LIMITS.maxEntryBytes }),
    );
    assert.throws(() => validateZipEntries(total), /expands past/);

    // Custom limits are honored.
    assert.throws(
      () => validateZipEntries([fake({ size: 10 })], { maxEntryBytes: 5 }),
      /per-file limit/,
    );
  });
});
