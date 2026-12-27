/**
 * Minimal, dependency-free ZIP central-directory parser + upload safeguards.
 *
 * Discovery often arrives as one big ZIP from the DA's office. We only need
 * the entry list (names, sizes, offsets) to review and extract entries one
 * at a time — never a general-purpose unzip. Parsing reads the central
 * directory at the end of the archive; extraction of an entry's bytes is
 * the caller's job (store = copy, deflate = inflate), starting at
 * entryDataOffset().
 *
 * Safeguards (validateZipEntries): entry-count and size caps, zip-slip
 * rejection (../, absolute paths, drive letters, backslash traversal),
 * encrypted entries and unsupported compression methods rejected, and
 * directory / __MACOSX noise skipped.
 */

export type ZipEntry = {
  name: string;
  /** Compression method: 0 = store, 8 = deflate. */
  method: number;
  compressedSize: number;
  /** Uncompressed size in bytes. */
  size: number;
  localHeaderOffset: number;
  /** General-purpose bit flags (bit 0 = encrypted). */
  flags: number;
};

export const ZIP_LIMITS = {
  maxEntries: 500,
  maxTotalUncompressedBytes: 1024 * 1024 * 1024, // 1 GB, matches MAX_SET_BYTES
  maxEntryBytes: 200 * 1024 * 1024, // 200 MB, matches MAX_FILE_BYTES
  supportedMethods: [0, 8] as readonly number[],
} as const;

export type ZipLimits = {
  maxEntries?: number;
  maxTotalUncompressedBytes?: number;
  maxEntryBytes?: number;
};

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_SIGNATURE = 0x02014b50;
const LOCAL_SIGNATURE = 0x04034b50;
const EOCD_MIN_BYTES = 22;
const MAX_COMMENT_BYTES = 0xffff;

function view(bytes: Uint8Array): DataView {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

/**
 * Parse the central directory of a ZIP archive.
 * Throws a plain Error with a user-readable message on malformed input.
 * Returns every entry, including directories and __MACOSX noise — run the
 * result through validateZipEntries() before extracting anything.
 */
export function parseZipEntries(bytes: Uint8Array): ZipEntry[] {
  if (bytes.length < EOCD_MIN_BYTES) {
    throw new Error("Not a ZIP file: file is too small.");
  }
  const dv = view(bytes);

  // Find the End Of Central Directory record, scanning backwards so an
  // archive comment (or signature bytes inside file data) can't fool us:
  // the real EOCD's comment length exactly reaches the end of the file.
  const scanFloor = Math.max(0, bytes.length - EOCD_MIN_BYTES - MAX_COMMENT_BYTES);
  let eocd = -1;
  for (let i = bytes.length - EOCD_MIN_BYTES; i >= scanFloor; i -= 1) {
    if (dv.getUint32(i, true) !== EOCD_SIGNATURE) continue;
    const commentLength = dv.getUint16(i + 20, true);
    if (i + EOCD_MIN_BYTES + commentLength === bytes.length) {
      eocd = i;
      break;
    }
  }
  if (eocd === -1) {
    throw new Error("Not a ZIP file: end of central directory not found.");
  }

  const diskNumber = dv.getUint16(eocd + 4, true);
  const centralDisk = dv.getUint16(eocd + 6, true);
  const entriesThisDisk = dv.getUint16(eocd + 8, true);
  const totalEntries = dv.getUint16(eocd + 10, true);
  const centralSize = dv.getUint32(eocd + 12, true);
  const centralOffset = dv.getUint32(eocd + 16, true);

  if (diskNumber !== 0 || centralDisk !== 0 || entriesThisDisk !== totalEntries) {
    throw new Error("Multi-disk ZIP archives are not supported.");
  }
  if (totalEntries === 0xffff || centralSize === 0xffffffff || centralOffset === 0xffffffff) {
    throw new Error("ZIP64 archives are not supported; split the archive and retry.");
  }
  if (centralOffset + centralSize > eocd) {
    throw new Error("Malformed ZIP file: central directory runs past the archive.");
  }

  const decoder = new TextDecoder("utf-8", { fatal: false });
  const entries: ZipEntry[] = [];
  let pos = centralOffset;

  for (let i = 0; i < totalEntries; i += 1) {
    if (pos + 46 > bytes.length || dv.getUint32(pos, true) !== CENTRAL_SIGNATURE) {
      throw new Error("Malformed ZIP file: bad central directory entry.");
    }
    const flags = dv.getUint16(pos + 8, true);
    const method = dv.getUint16(pos + 10, true);
    const compressedSize = dv.getUint32(pos + 20, true);
    const size = dv.getUint32(pos + 24, true);
    const nameLength = dv.getUint16(pos + 28, true);
    const extraLength = dv.getUint16(pos + 30, true);
    const commentLength = dv.getUint16(pos + 32, true);
    const localHeaderOffset = dv.getUint32(pos + 42, true);

    const nameStart = pos + 46;
    const nameEnd = nameStart + nameLength;
    if (nameEnd + extraLength + commentLength > bytes.length) {
      throw new Error("Malformed ZIP file: central directory entry is truncated.");
    }
    if (compressedSize === 0xffffffff || size === 0xffffffff || localHeaderOffset === 0xffffffff) {
      throw new Error("ZIP64 archives are not supported; split the archive and retry.");
    }
    const name = decoder.decode(bytes.subarray(nameStart, nameEnd));
    entries.push({ name, method, compressedSize, size, localHeaderOffset, flags });
    pos = nameEnd + extraLength + commentLength;
  }

  return entries;
}

function isSkippable(name: string): boolean {
  if (name.endsWith("/")) return true; // directory entry
  const segments = name.split("/");
  return segments.includes("__MACOSX");
}

/** Throw if an entry name could escape the extraction directory. */
function assertSafeName(name: string): void {
  if (!name || name.includes("\0")) {
    throw new Error("ZIP entry has an empty or invalid name.");
  }
  // Backslashes are path separators on Windows; a name containing one can
  // smuggle traversal past a forward-slash-only check. Reject outright —
  // well-formed ZIPs always use forward slashes.
  if (name.includes("\\")) {
    throw new Error(`Unsafe ZIP entry name (backslash path): ${name}`);
  }
  if (name.startsWith("/") || /^[a-zA-Z]:/.test(name)) {
    throw new Error(`Unsafe ZIP entry name (absolute path): ${name}`);
  }
  if (name.split("/").includes("..")) {
    throw new Error(`Unsafe ZIP entry name (path traversal): ${name}`);
  }
}

/**
 * Enforce upload safeguards and return the extractable entries (directories
 * and __MACOSX noise removed). Throws a plain Error on the first violation.
 */
export function validateZipEntries(
  entries: readonly ZipEntry[],
  limits: ZipLimits = {},
): ZipEntry[] {
  const maxEntries = limits.maxEntries ?? ZIP_LIMITS.maxEntries;
  const maxTotal = limits.maxTotalUncompressedBytes ?? ZIP_LIMITS.maxTotalUncompressedBytes;
  const maxEntry = limits.maxEntryBytes ?? ZIP_LIMITS.maxEntryBytes;

  if (entries.length > maxEntries) {
    throw new Error(
      `ZIP archive has ${entries.length} entries; the limit is ${maxEntries}. Split it and retry.`,
    );
  }

  const kept: ZipEntry[] = [];
  let totalUncompressed = 0;

  for (const entry of entries) {
    if (isSkippable(entry.name)) continue;
    assertSafeName(entry.name);

    if (!Number.isFinite(entry.size) || entry.size < 0 || entry.compressedSize < 0) {
      throw new Error(`ZIP entry "${entry.name}" has an invalid size.`);
    }
    // Bit 0 = traditional encryption, bit 6 = strong encryption.
    if ((entry.flags & 0x0001) !== 0 || (entry.flags & 0x0040) !== 0) {
      throw new Error(`ZIP entry "${entry.name}" is encrypted; decrypt it before uploading.`);
    }
    if (!ZIP_LIMITS.supportedMethods.includes(entry.method)) {
      throw new Error(
        `ZIP entry "${entry.name}" uses unsupported compression method ${entry.method} (only store and deflate are supported).`,
      );
    }
    if (entry.size > maxEntry) {
      throw new Error(
        `ZIP entry "${entry.name}" is ${entry.size} bytes uncompressed; the per-file limit is ${maxEntry} bytes.`,
      );
    }
    totalUncompressed += entry.size;
    if (totalUncompressed > maxTotal) {
      throw new Error(`ZIP archive expands past the ${maxTotal}-byte limit; split it and retry.`);
    }
    kept.push(entry);
  }

  return kept;
}

/**
 * Byte offset where an entry's (still-compressed) data begins, computed
 * from its local file header. The local header's name/extra lengths can
 * differ from the central directory's, so they must be read here.
 */
export function entryDataOffset(bytes: Uint8Array, entry: ZipEntry): number {
  const start = entry.localHeaderOffset;
  if (start < 0 || start + 30 > bytes.length) {
    throw new Error(`Malformed ZIP file: local header for "${entry.name}" is out of range.`);
  }
  const dv = view(bytes);
  if (dv.getUint32(start, true) !== LOCAL_SIGNATURE) {
    throw new Error(`Malformed ZIP file: bad local header for "${entry.name}".`);
  }
  const nameLength = dv.getUint16(start + 26, true);
  const extraLength = dv.getUint16(start + 28, true);
  const dataStart = start + 30 + nameLength + extraLength;
  if (dataStart + entry.compressedSize > bytes.length) {
    throw new Error(`Malformed ZIP file: data for "${entry.name}" is truncated.`);
  }
  return dataStart;
}
