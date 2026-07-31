export interface ExtractedDoc {
  pages: string[];
  text: string;
  pageCount: number;
  /** char offset in `text` where each page starts */
  pageOffsets: number[];
}

export interface ChunkDraft {
  chunkIndex: number;
  content: string;
  tokenCount: number;
  sectionPath: string | null;
  clauseRef: string | null;
  heading: string | null;
  pageStart: number | null;
  pageEnd: number | null;
  charStart: number;
  charEnd: number;
}

export interface RetrievedChunk {
  chunkId: string;
  chunkIndex: number;
  content: string;
  clauseRef: string | null;
  sectionPath: string | null;
  heading: string | null;
  pageStart: number | null;
  score: number;
}

export interface RetrieveArgs {
  contractId: string;
  query: string;
  k?: number;
  minScore?: number;
  efSearch?: number;
  versionId?: string;
}

export interface SourceRef {
  sid: string;
  chunkId: string;
  clauseRef: string | null;
  sectionPath: string | null;
  heading: string | null;
  page: number | null;
  score: number;
}
