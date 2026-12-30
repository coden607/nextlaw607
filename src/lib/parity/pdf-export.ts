/**
 * Minimal dependency-free PDF writer for Brief Check reports.
 * Clean-room: generated solely from the user's own scan report text.
 * No licensed content. Not Shepard's/KeyCite — the report's own
 * disclaimers ride along verbatim.
 *
 * Standard Type1 Helvetica / Helvetica-Bold (no embedded font), WinAnsi
 * text: common legal punctuation is mapped to ASCII equivalents and any
 * other non-WinAnsi character is replaced, never emitted raw, so byte
 * offsets in the xref table stay exact.
 */

export const PDF_MIME = "application/pdf";

const PAGE_W = 612; // US Letter, points
const PAGE_H = 792;
const MARGIN = 72;
const TEXT_W = PAGE_W - MARGIN * 2;

const CHAR_MAP: Record<string, string> = {
  "\u2018": "'", "\u2019": "'", "\u201C": '"', "\u201D": '"',
  "\u2013": "-", "\u2014": "--", "\u2026": "...", "\u00A7": "S",
  "\u2022": "-", "\u2713": "[x]", "\u2717": "[ ]", "\u00B7": "-",
  "\u2192": "->", "\u00A0": " ",
};

/** Map to printable WinAnsi-safe ASCII; strip controls. */
export function toPdfText(text: string): string {
  let out = "";
  for (const ch of text) {
    if (CHAR_MAP[ch]) out += CHAR_MAP[ch];
    else if (ch >= " " && ch <= "~") out += ch;
    else if (ch === "\t") out += "  ";
    // anything else dropped rather than corrupting offsets/encoding
  }
  return out;
}

export function escapePdfString(text: string): string {
  return toPdfText(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

type Segment = { text: string; bold: boolean };
type Line = { segments: Segment[]; size: number; leading: number; indent: number; spaceBefore: number };

function parseSegments(line: string): Segment[] {
  return line.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((seg) => {
    const bold = seg.startsWith("**") && seg.endsWith("**");
    return { text: toPdfText(bold ? seg.slice(2, -2) : seg), bold };
  });
}

/** Approx Helvetica advance: 0.52em avg, bold slightly wider. Conservative. */
function widthOf(text: string, size: number, bold: boolean): number {
  let w = 0;
  for (const ch of text) {
    const narrow = "iljtfI.,:;'| ".includes(ch);
    const wide = "mwMW@".includes(ch);
    w += (narrow ? 0.3 : wide ? 0.85 : 0.55) * size * (bold ? 1.04 : 1);
  }
  return w;
}

function wrapSegments(segments: Segment[], size: number, indent: number): Segment[][] {
  const maxW = TEXT_W - indent;
  const words: Segment[] = [];
  for (const seg of segments) {
    for (const part of seg.text.split(/(\s+)/)) {
      if (part) words.push({ text: part, bold: seg.bold });
    }
  }
  const lines: Segment[][] = [];
  let cur: Segment[] = [];
  let curW = 0;
  for (const word of words) {
    const isSpace = /^\s+$/.test(word.text);
    // Hard-split a single word longer than the line (long URLs/cites).
    if (!isSpace && widthOf(word.text, size, word.bold) > maxW) {
      if (cur.length) { lines.push(cur); cur = []; curW = 0; }
      let chunk = "";
      for (const ch of word.text) {
        if (widthOf(chunk + ch, size, word.bold) > maxW && chunk) {
          lines.push([{ text: chunk, bold: word.bold }]); chunk = ch;
        } else chunk += ch;
      }
      if (chunk) { cur = [{ text: chunk, bold: word.bold }]; curW = widthOf(chunk, size, word.bold); }
      continue;
    }
    const w = widthOf(word.text, size, word.bold);
    if (!isSpace && curW + w > maxW && cur.length) {
      lines.push(cur); cur = [word]; curW = w;
    } else {
      if (cur.length || !isSpace) { cur.push(word); curW += w; }
    }
  }
  if (cur.length) lines.push(cur);
  const coalesced = lines.map((line) => {
    const merged: Segment[] = [];
    for (const seg of line) {
      const last = merged[merged.length - 1];
      if (last && last.bold === seg.bold) last.text += seg.text;
      else merged.push({ ...seg });
    }
    return merged;
  });
  return coalesced.length ? coalesced : [[]];
}

function layout(report: string): Line[] {
  const lines: Line[] = [];
  for (const raw of report.split("\n")) {
    if (!raw.trim()) { lines.push({ segments: [], size: 11, leading: 8, indent: 0, spaceBefore: 0 }); continue; }
    const heading = raw.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      const size = heading[1].length === 1 ? 16 : heading[1].length === 2 ? 14 : 12;
      const segs = [{ text: toPdfText(heading[2].replace(/\*\*/g, "")), bold: true }];
      wrapSegments(segs, size, 0).forEach((s, i) =>
        lines.push({ segments: s, size, leading: size * 1.35, indent: 0, spaceBefore: i === 0 ? 12 : 0 }));
      continue;
    }
    const bullet = raw.match(/^(\s*)-\s+(.*)$/);
    if (bullet) {
      const indent = 18 + Math.floor(bullet[1].length / 2) * 18;
      const segs = [{ text: "- ", bold: false }, ...parseSegments(bullet[2])];
      wrapSegments(segs, 11, indent).forEach((s) =>
        lines.push({ segments: s, size: 11, leading: 15, indent, spaceBefore: 0 }));
      continue;
    }
    wrapSegments(parseSegments(raw), 11, 0).forEach((s) =>
      lines.push({ segments: s, size: 11, leading: 15, indent: 0, spaceBefore: 0 }));
  }
  return lines;
}

function pageStream(lines: Line[], pageNo: number, pageCount: number): string {
  let y = PAGE_H - MARGIN;
  const ops: string[] = [];
  for (const line of lines) {
    y -= line.spaceBefore;
    if (line.segments.length) {
      let x = MARGIN + line.indent;
      for (const seg of line.segments) {
        if (!seg.text) continue;
        ops.push(
          `BT /${seg.bold ? "F2" : "F1"} ${line.size} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${escapePdfString(seg.text)}) Tj ET`,
        );
        x += widthOf(seg.text, line.size, seg.bold);
      }
    }
    y -= line.leading;
  }
  const footer = `NextLaw607 Brief Check - page ${pageNo} of ${pageCount}`;
  ops.push(`BT /F1 8 Tf ${MARGIN} 36 Td (${escapePdfString(footer)}) Tj ET`);
  return ops.join("\n");
}

/** Convert the Markdown-ish Brief Check report to a real .pdf byte array. */
export function buildPdfFromReport(report: string): Uint8Array {
  const all = layout(report);
  const pages: Line[][] = [];
  let cur: Line[] = [];
  let used = 0;
  const usable = PAGE_H - MARGIN * 2;
  for (const line of all) {
    const h = line.leading + line.spaceBefore;
    if (used + h > usable && cur.length) { pages.push(cur); cur = []; used = 0; }
    cur.push(line); used += h;
  }
  if (cur.length || !pages.length) pages.push(cur);

  // Objects: 1 catalog, 2 pages, 3 F1, 4 F2, then per page: page + content.
  const objects: string[] = [];
  const pageObjNums = pages.map((_, i) => 5 + i * 2);
  objects[1] = `<< /Type /Catalog /Pages 2 0 R >>`;
  objects[2] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${pages.length} >>`;
  objects[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`;
  objects[4] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`;
  pages.forEach((lines, i) => {
    const content = pageStream(lines, i + 1, pages.length);
    objects[pageObjNums[i]] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${pageObjNums[i] + 1} 0 R >>`;
    objects[pageObjNums[i] + 1] = `<< /Length ${content.length} >>\nstream\n${content}\nendstream`;
  });

  const count = objects.length; // index 0 unused; objects 1..count-1
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (let n = 1; n < count; n++) {
    offsets[n] = pdf.length;
    pdf += `${n} 0 obj\n${objects[n]}\nendobj\n`;
  }
  const xrefAt = pdf.length;
  pdf += `xref\n0 ${count}\n0000000000 65535 f \n`;
  for (let n = 1; n < count; n++) {
    pdf += `${String(offsets[n]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`;
  // All content is ASCII by construction (toPdfText), so char == byte.
  return new TextEncoder().encode(pdf);
}
