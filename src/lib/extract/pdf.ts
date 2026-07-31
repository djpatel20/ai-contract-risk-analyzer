import { extractText, getDocumentProxy } from "unpdf";
import { normalizeText, stripRunningHeaders } from "./normalize";
import type { ExtractedDoc } from "@/types/contract";

const PAGE_SEP = "\n\n";

export async function extractPdf(buf: Buffer): Promise<ExtractedDoc> {
  const pdf = await getDocumentProxy(new Uint8Array(buf));
  const { totalPages, text } = await extractText(pdf, { mergePages: false });
  const pages = stripRunningHeaders((text as string[]).map(normalizeText));

  const pageOffsets: number[] = [];
  let cursor = 0;
  for (const page of pages) {
    pageOffsets.push(cursor);
    cursor += page.length + PAGE_SEP.length;
  }

  return {
    pages,
    text: pages.join(PAGE_SEP),
    pageCount: totalPages,
    pageOffsets,
  };
}
