import { z } from "zod";

// Gemini's responseSchema support is partial: avoid .optional()/.nullable()/
// .default(), unions, .refine(), .regex(), .datetime(), .min() — required
// fields with "empty string if unknown" instructions are far more reliable.
// z.enum() and .describe() are the strongest steering tools available.

export const RISK_CATEGORIES = [
  "LIABILITY",
  "INDEMNITY",
  "TERMINATION",
  "PAYMENT",
  "IP_OWNERSHIP",
  "CONFIDENTIALITY",
  "DATA_PRIVACY",
  "AUTO_RENEWAL",
  "GOVERNING_LAW",
  "DISPUTE_RESOLUTION",
  "NON_COMPETE",
  "WARRANTY",
  "FORCE_MAJEURE",
  "ASSIGNMENT",
  "SLA",
  "OTHER",
] as const;

export const riskFindingSchema = z.object({
  category: z.enum(RISK_CATEGORIES),
  severity: z.enum(["INFO", "LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  title: z.string().describe("Under 80 chars, states the risk not the clause topic."),
  description: z.string().describe("2-3 sentences: what the clause does and why it is risky."),
  rationale: z.string().describe("Which party bears the risk and the concrete downside."),
  recommendation: z.string().describe("A specific redline: what language to add or remove."),
  quotedText: z.string().describe("VERBATIM contiguous quote from the excerpts. Never paraphrase."),
  clauseRef: z.string().describe('e.g. "Clause 7.2". Empty string if the excerpt has no number.'),
  sourceIds: z.array(z.string()).describe("The [Sn] ids the finding is grounded in."),
  confidence: z.number().describe("0 to 1."),
});

export const riskAnalysisSchema = z.object({
  findings: z.array(riskFindingSchema),
  overallRiskLevel: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  notableAbsences: z
    .array(z.string())
    .describe("Protections a contract of this type normally has but this one lacks."),
});

export const partySchema = z.object({ name: z.string(), role: z.string() });

export const contractSummarySchema = z.object({
  executiveSummary: z.string().describe("120-200 words, plain English, no legalese."),
  contractType: z.string(),
  parties: z.array(partySchema),
  effectiveDate: z.string().describe("ISO date if stated, else the contract's own wording, else ''."),
  termDescription: z.string(),
  renewalTerms: z.string(),
  governingLaw: z.string(),
  totalValue: z.string(),
  keyObligations: z.array(
    z.object({ party: z.string(), obligation: z.string(), clauseRef: z.string() }),
  ),
  keyDates: z.array(z.object({ label: z.string(), date: z.string(), clauseRef: z.string() })),
});

export type RiskFinding = z.infer<typeof riskFindingSchema>;
export type RiskAnalysis = z.infer<typeof riskAnalysisSchema>;
export type ContractSummaryOutput = z.infer<typeof contractSummarySchema>;
