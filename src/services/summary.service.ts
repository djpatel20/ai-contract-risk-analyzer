import { generateText, Output, NoObjectGeneratedError } from "ai";
import { google } from "@ai-sdk/google";
import { prisma } from "@/lib/db";
import { contractSummarySchema } from "@/lib/ai/schemas";
import { SUMMARY_SYSTEM } from "@/lib/ai/prompts";
import { MODELS, SUMMARY_PROMPT_VERSION } from "@/lib/ai/models";
import { AppError } from "@/lib/errors";
import type { ContractSummary } from "@prisma/client";

export async function generateSummary(args: {
  contractId: string;
  versionId: string;
  force?: boolean;
}): Promise<ContractSummary> {
  const { contractId, versionId, force = false } = args;

  if (!force) {
    const cached = await prisma.contractSummary.findUnique({
      where: { contractVersionId_promptVersion: { contractVersionId: versionId, promptVersion: SUMMARY_PROMPT_VERSION } },
    });
    if (cached) return cached;
  }

  const version = await prisma.contractVersion.findUniqueOrThrow({
    where: { id: versionId },
    select: { extractedText: true },
  });
  if (!version.extractedText) {
    throw new AppError("This contract has not finished extraction yet.", 409);
  }

  // gemini-3.5-flash's 1M context window comfortably fits an MVP-sized
  // contract whole — RAG would only lose information for a single-pass
  // summary. Chat and risk detection retrieve chunks instead; this doesn't.
  let output;
  try {
    ({ output } = await generateText({
      model: google(MODELS.extraction),
      temperature: 0,
      system: SUMMARY_SYSTEM,
      prompt: `<contract>\n${version.extractedText}\n</contract>`,
      output: Output.object({ schema: contractSummarySchema }),
    }));
  } catch (err) {
    if (NoObjectGeneratedError.isInstance(err)) {
      throw new AppError("The model failed to produce a valid summary. Please try again.", 502);
    }
    throw err;
  }

  return prisma.contractSummary.upsert({
    where: {
      contractVersionId_promptVersion: { contractVersionId: versionId, promptVersion: SUMMARY_PROMPT_VERSION },
    },
    create: {
      contractId,
      contractVersionId: versionId,
      model: MODELS.extraction,
      promptVersion: SUMMARY_PROMPT_VERSION,
      executiveSummary: output.executiveSummary,
      contractType: output.contractType || null,
      parties: output.parties,
      effectiveDate: output.effectiveDate || null,
      termDescription: output.termDescription || null,
      renewalTerms: output.renewalTerms || null,
      governingLaw: output.governingLaw || null,
      totalValue: output.totalValue || null,
      keyObligations: output.keyObligations,
      keyDates: output.keyDates,
      sourceChunkIds: [],
    },
    update: {
      executiveSummary: output.executiveSummary,
      contractType: output.contractType || null,
      parties: output.parties,
      effectiveDate: output.effectiveDate || null,
      termDescription: output.termDescription || null,
      renewalTerms: output.renewalTerms || null,
      governingLaw: output.governingLaw || null,
      totalValue: output.totalValue || null,
      keyObligations: output.keyObligations,
      keyDates: output.keyDates,
    },
  });
}
