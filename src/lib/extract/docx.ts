import mammoth from "mammoth";
import { normalizeText } from "./normalize";
import type { ExtractedDoc } from "@/types/contract";

// DOCX has no page concept until rendered — pageStart/End stay null for
// these chunks; citation falls back to clause reference only.
export async function extractDocx(buf: Buffer): Promise<ExtractedDoc> {
  const { value } = await mammoth.extractRawText({ buffer: buf });
  const text = normalizeText(value);
  return { pages: [text], text, pageCount: 1, pageOffsets: [0] };
}
