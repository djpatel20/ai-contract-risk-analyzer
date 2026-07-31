/** Collapse Windows line endings, de-hyphenate line-break splits, and
 *  strip excess blank lines so chunk boundaries and page offsets are stable. */
export function normalizeText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/(\w)-\n(\w)/g, "$1$2")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Strips a line that repeats on more than `threshold` of pages — typical
 *  running headers/footers ("Page 3 of 12", a company name on every page). */
export function stripRunningHeaders(pages: string[], threshold = 0.6): string[] {
  const lineCounts = new Map<string, number>();
  for (const page of pages) {
    const lines = new Set(page.split("\n").map((l) => l.trim()).filter(Boolean));
    for (const line of lines) lineCounts.set(line, (lineCounts.get(line) ?? 0) + 1);
  }

  const minCount = Math.max(2, Math.ceil(pages.length * threshold));
  const repeated = new Set(
    [...lineCounts.entries()].filter(([, count]) => count >= minCount).map(([line]) => line),
  );
  if (repeated.size === 0) return pages;

  return pages.map((page) =>
    page
      .split("\n")
      .filter((line) => !repeated.has(line.trim()))
      .join("\n"),
  );
}

/** Gate for scanned/image-only PDFs: near-empty extracted text per page. */
export function needsOcr(text: string, pageCount: number): boolean {
  const density = text.replace(/\s/g, "").length / Math.max(1, pageCount);
  return density < 100;
}
