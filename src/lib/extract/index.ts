import { extractPdf } from "./pdf";
import { extractDocx } from "./docx";
import { needsOcr } from "./normalize";
import type { ExtractedDoc } from "@/types/contract";
import type { SourceFormat } from "@prisma/client";

export class PasswordProtectedError extends Error {
  constructor() {
    super("This PDF is password protected.");
  }
}

export class NeedsOcrError extends Error {
  constructor() {
    super("This document appears to be scanned/image-only and has no extractable text.");
  }
}

export async function extractDocument(buf: Buffer, format: SourceFormat): Promise<ExtractedDoc> {
  let doc: ExtractedDoc;

  try {
    doc = format === "PDF" ? await extractPdf(buf) : await extractDocx(buf);
  } catch (err) {
    const message = err instanceof Error ? err.message.toLowerCase() : "";
    if (message.includes("password") || message.includes("encrypted")) {
      throw new PasswordProtectedError();
    }
    throw err;
  }

  if (needsOcr(doc.text, doc.pageCount)) throw new NeedsOcrError();
  return doc;
}
