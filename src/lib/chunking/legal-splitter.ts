import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { countTokens } from "./tokens";
import type { ChunkDraft } from "@/types/contract";

const CHUNK_SIZE = 1200; // chars, ~300 tokens
const CHUNK_OVERLAP = 180; // ~15%, enough to keep a proviso attached to its clause

// Matches lines like "7.", "7.2", "Section 12.3", "ARTICLE IV", "12.3 LIMITATION OF LIABILITY"
const HEADING_RE =
  /^[ \t]*(?:(?:ARTICLE|SECTION|CLAUSE|SCHEDULE|ANNEX|EXHIBIT|APPENDIX)\s+)?((?:\d+(?:\.\d+)*)|(?:[IVXLC]+))[.)]?\s+(?=\S)(.{0,140})$/gim;

interface Segment {
  sectionPath: string | null;
  clauseRef: string | null;
  heading: string | null;
  text: string;
  charStart: number;
}

function segmentByClause(fullText: string): Segment[] {
  const matches = [...fullText.matchAll(HEADING_RE)];
  if (matches.length === 0) {
    return [{ sectionPath: null, clauseRef: null, heading: null, text: fullText, charStart: 0 }];
  }

  const segments: Segment[] = [];

  // Preamble before the first detected heading, if any.
  const firstIndex = matches[0].index ?? 0;
  if (firstIndex > 0) {
    segments.push({
      sectionPath: null,
      clauseRef: null,
      heading: null,
      text: fullText.slice(0, firstIndex),
      charStart: 0,
    });
  }

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const start = match.index ?? 0;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? fullText.length) : fullText.length;
    const sectionPath = match[1];
    const heading = match[2]?.trim() || null;

    segments.push({
      sectionPath,
      clauseRef: `Clause ${sectionPath}`,
      heading,
      text: fullText.slice(start, end),
      charStart: start,
    });
  }

  return segments;
}

function pageForOffset(pageOffsets: number[], offset: number): number | null {
  if (pageOffsets.length === 0) return null;
  let page = 0;
  for (let i = 0; i < pageOffsets.length; i++) {
    if (pageOffsets[i] <= offset) page = i;
    else break;
  }
  return page + 1;
}

/** Prepends the clause breadcrumb INTO the embedded text — the single
 *  highest-ROI retrieval trick here. It makes "what does clause 7.2 say"
 *  match both lexically and semantically, and survives into the LLM context. */
function withHeader(seg: Segment, i: number, n: number, body: string): string {
  const crumb = [seg.clauseRef, seg.heading].filter(Boolean).join(" — ");
  const part = n > 1 ? ` (part ${i + 1}/${n})` : "";
  return crumb ? `${crumb}${part}\n${body}` : body;
}

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: CHUNK_SIZE,
  chunkOverlap: CHUNK_OVERLAP,
  keepSeparator: true,
  separators: ["\n\n\n", "\n\n", "\n", "; ", ". ", " ", ""],
});

export async function chunkContract(
  fullText: string,
  pageOffsets: number[],
): Promise<ChunkDraft[]> {
  const segments = segmentByClause(fullText);
  const drafts: ChunkDraft[] = [];
  let idx = 0;

  for (const seg of segments) {
    if (!seg.text.trim()) continue;

    const pieces =
      seg.text.length <= CHUNK_SIZE
        ? [seg.text]
        : (await splitter.createDocuments([seg.text])).map((d) => d.pageContent);

    let cursor = 0;
    for (let i = 0; i < pieces.length; i++) {
      const rel = seg.text.indexOf(pieces[i], cursor);
      const start = seg.charStart + (rel >= 0 ? rel : cursor);
      cursor = (rel >= 0 ? rel : cursor) + pieces[i].length - CHUNK_OVERLAP;

      const content = withHeader(seg, i, pieces.length, pieces[i]);

      drafts.push({
        chunkIndex: idx++,
        content,
        tokenCount: countTokens(content),
        sectionPath: seg.sectionPath,
        clauseRef: seg.clauseRef,
        heading: seg.heading,
        charStart: start,
        charEnd: start + pieces[i].length,
        pageStart: pageForOffset(pageOffsets, start),
        pageEnd: pageForOffset(pageOffsets, start + pieces[i].length),
      });
    }
  }

  return drafts;
}
