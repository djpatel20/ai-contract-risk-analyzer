import {
  streamText,
  convertToModelMessages,
  createUIMessageStreamResponse,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { retrieveChunks, buildContextBlock } from "@/services/retrieval.service";
import { appendMessages } from "@/services/chat.service";
import { requireContractAccessApi } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { enforceRateLimit } from "@/lib/rate-limit";
import { CONTRACT_QA_SYSTEM } from "@/lib/ai/prompts";
import { MODELS } from "@/lib/ai/models";
import { AppError, toErrorResponse } from "@/lib/errors";

export const runtime = "nodejs";
export const maxDuration = 60;

const Body = z.object({
  chatSessionId: z.string().uuid(),
  contractId: z.string().uuid(),
  messages: z.array(z.any()),
});

function lastUserText(messages: UIMessage[]): string {
  const last = messages.at(-1);
  return (last?.parts ?? [])
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("\n")
    .trim();
}

export async function POST(req: Request) {
  try {
    const { chatSessionId, contractId, messages } = Body.parse(await req.json());
    const { userId } = await requireContractAccessApi(contractId);

    await enforceRateLimit(`chat:${userId}`, { limit: 30, windowMs: 60 * 1000 });

    const session = await prisma.chatSession.findFirst({
      where: { id: chatSessionId, contractId, userId },
      select: { id: true },
    });
    if (!session) throw new AppError("Chat session not found.", 404);

    const question = lastUserText(messages as UIMessage[]);
    if (!question) throw new AppError("Message cannot be empty.", 400);

    const hits = await retrieveChunks({ contractId, query: question, k: 8, minScore: 0.4 });
    const { text: contextBlock, sources } = buildContextBlock(hits);

    const history = await convertToModelMessages((messages as UIMessage[]).slice(0, -1));

    const result = streamText({
      model: google(MODELS.chat),
      system: CONTRACT_QA_SYSTEM,
      temperature: 0.2,
      maxOutputTokens: 2048,
      messages: [
        ...history,
        {
          role: "user",
          content:
            `<contract_excerpts>\n${contextBlock || "(no relevant excerpts found)"}\n</contract_excerpts>\n\n` +
            `QUESTION: ${question}\n\n` +
            `Answer using ONLY the excerpts. Cite every factual claim as [S1], [S2] matching the ` +
            `excerpt ids. If the excerpts do not contain the answer, say so and name what additional ` +
            `clause you would need.`,
        },
      ],
      onFinish: async ({ text, usage, finishReason }) => {
        await appendMessages({
          chatSessionId,
          userText: question,
          assistantText: text,
          citedChunkIds: sources.map((s) => s.chunkId),
          promptTokens: usage.inputTokens ?? 0,
          completionTokens: usage.outputTokens ?? 0,
          finishReason,
        });
      },
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream,
        originalMessages: messages as UIMessage[],
      }),
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
