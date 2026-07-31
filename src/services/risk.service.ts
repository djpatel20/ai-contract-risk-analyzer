import { randomUUID } from "node:crypto";
import { generateText, Output, NoObjectGeneratedError } from "ai";
import { google } from "@ai-sdk/google";
import { prisma } from "@/lib/db";
import { riskAnalysisSchema, type RiskFinding as RiskFindingOutput } from "@/lib/ai/schemas";
import { RISK_MAP_SYSTEM, RISK_REDUCE_SYSTEM } from "@/lib/ai/prompts";
import { MODELS, RISK_PROMPT_VERSION } from "@/lib/ai/models";
import { AppError } from "@/lib/errors";
import type { RiskCategory, RiskFinding } from "@prisma/client";

const BATCH_TOKEN_BUDGET = 8000;
const MAP_CONCURRENCY = 3;

interface Excerpt {
  sid: string;
  clauseRef: string | null;
  sectionPath: string | null;
  heading: string | null;
  pageStart: number | null;
  content: string;
}

function buildBatches(
  chunks: { content: string; tokenCount: number; clauseRef: string | null; sectionPath: string | null; heading: string | null; pageStart: number | null }[],
): Excerpt[][] {
  const batches: Excerpt[][] = [];
  let current: Excerpt[] = [];
  let currentTokens = 0;

  for (const chunk of chunks) {
    if (currentTokens + chunk.tokenCount > BATCH_TOKEN_BUDGET && current.length > 0) {
      batches.push(current);
      current = [];
      currentTokens = 0;
    }
    current.push({
      sid: `S${current.length + 1}`,
      clauseRef: chunk.clauseRef,
      sectionPath: chunk.sectionPath,
      heading: chunk.heading,
      pageStart: chunk.pageStart,
      content: chunk.content,
    });
    currentTokens += chunk.tokenCount;
  }
  if (current.length > 0) batches.push(current);
  return batches;
}

function excerptsToBlock(excerpts: Excerpt[]): string {
  return excerpts
    .map((e) => {
      const label = e.clauseRef ?? e.sectionPath ?? "unlabeled";
      return `[${e.sid}] ${label}${e.heading ? ` — ${e.heading}` : ""}\n${e.content}`;
    })
    .join("\n\n---\n\n");
}

async function mapWithConcurrency<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

function normalizeForMatch(text: string): string {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

export async function analyzeRisks(args: {
  contractId: string;
  versionId: string;
  force?: boolean;
  perspective?: string;
}): Promise<RiskFinding[]> {
  const { contractId, versionId, force = false, perspective = "Customer" } = args;

  if (!force) {
    const cached = await prisma.riskFinding.findMany({
      where: { contractVersionId: versionId, promptVersion: RISK_PROMPT_VERSION },
      orderBy: { severity: "desc" },
    });
    if (cached.length > 0) return cached;
  }

  const version = await prisma.contractVersion.findUniqueOrThrow({
    where: { id: versionId },
    select: { extractedText: true },
  });
  if (!version.extractedText) {
    throw new AppError("This contract has not finished extraction yet.", 409);
  }
  const fullText = version.extractedText;
  const normalizedFullText = normalizeForMatch(fullText);

  const chunks = await prisma.documentChunk.findMany({
    where: { contractVersionId: versionId },
    orderBy: { chunkIndex: "asc" },
    select: { content: true, tokenCount: true, clauseRef: true, sectionPath: true, heading: true, pageStart: true },
  });
  if (chunks.length === 0) {
    throw new AppError("This contract has no chunks to analyze yet.", 409);
  }

  const batches = buildBatches(chunks);

  // ---- MAP ----
  const batchResults = await mapWithConcurrency(batches, MAP_CONCURRENCY, async (batch) => {
    try {
      const { output } = await generateText({
        model: google(MODELS.extraction),
        temperature: 0,
        system: RISK_MAP_SYSTEM(perspective),
        prompt: `<contract_excerpts>\n${excerptsToBlock(batch)}\n</contract_excerpts>\n\nIdentify risk findings grounded in these excerpts.`,
        output: Output.object({ schema: riskAnalysisSchema }),
      });
      return output.findings;
    } catch (err) {
      if (NoObjectGeneratedError.isInstance(err)) return [];
      throw err;
    }
  });

  // ---- VERIFY ----
  // The single highest-value hallucination guard: drop any finding whose
  // quotedText doesn't actually appear (normalized) in the source text.
  const verified = batchResults
    .flat()
    .filter((f) => normalizedFullText.includes(normalizeForMatch(f.quotedText)));

  if (verified.length === 0) {
    await prisma.riskFinding.deleteMany({ where: { contractVersionId: versionId, promptVersion: RISK_PROMPT_VERSION } });
    return [];
  }

  // ---- REDUCE ----
  let merged;
  try {
    const { output } = await generateText({
      model: google(MODELS.reduce),
      temperature: 0,
      system: RISK_REDUCE_SYSTEM,
      prompt:
        `<contract>\n${fullText}\n</contract>\n\n` +
        `<candidate_findings>\n${JSON.stringify(verified, null, 2)}\n</candidate_findings>\n\n` +
        `Merge duplicates, set overallRiskLevel, and identify notableAbsences.`,
      output: Output.object({ schema: riskAnalysisSchema }),
    });
    merged = output;
  } catch (err) {
    if (!NoObjectGeneratedError.isInstance(err)) throw err;
    // Fall back to the unmerged, verified findings rather than losing them.
    merged = { findings: verified, overallRiskLevel: "MEDIUM" as const, notableAbsences: [] };
  }

  // Re-verify post-merge: the reduce pass can rephrase quotes.
  const finalFindings: RiskFindingOutput[] = merged.findings.filter((f) =>
    normalizedFullText.includes(normalizeForMatch(f.quotedText)),
  );

  await prisma.$transaction([
    prisma.riskFinding.deleteMany({ where: { contractVersionId: versionId, promptVersion: RISK_PROMPT_VERSION } }),
    prisma.riskFinding.createMany({
      data: finalFindings.map((f) => ({
        id: randomUUID(),
        contractId,
        contractVersionId: versionId,
        category: f.category as RiskCategory,
        severity: f.severity,
        title: f.title,
        description: f.description,
        rationale: f.rationale || null,
        recommendation: f.recommendation || null,
        quotedText: f.quotedText,
        clauseRef: f.clauseRef || null,
        confidence: f.confidence,
        sourceChunkIds: [],
        model: MODELS.reduce,
        promptVersion: RISK_PROMPT_VERSION,
      })),
    }),
  ]);

  return prisma.riskFinding.findMany({
    where: { contractVersionId: versionId, promptVersion: RISK_PROMPT_VERSION },
    orderBy: { severity: "desc" },
  });
}
