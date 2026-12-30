import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { extractDocumentText } from "@/lib/discovery/extract.server";

const MAX_BRIEF_BYTES = 20 * 1024 * 1024;

/** Extract a motion/brief file for Brief Check. Original bytes are not stored. */
export const extractBriefFile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { name: string; base64: string }) => input)
  .handler(async ({ data }) => {
    if (!/\.(pdf|docx|txt)$/i.test(data.name)) {
      throw new Error("Brief Check accepts PDF, DOCX, or TXT files.");
    }
    const bytes = Buffer.from(data.base64, "base64");
    if (!bytes.length) throw new Error("That file is empty.");
    if (bytes.length > MAX_BRIEF_BYTES) throw new Error("Brief Check file limit is 20 MB.");
    const extracted = await extractDocumentText(data.name, bytes);
    return { name: data.name, sizeBytes: bytes.length, text: extracted.content };
  });
