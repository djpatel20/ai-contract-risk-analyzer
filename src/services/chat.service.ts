import { prisma } from "@/lib/db";

export async function ensureChatSession(args: { userId: string; contractId: string }) {
  const existing = await prisma.chatSession.findFirst({
    where: { userId: args.userId, contractId: args.contractId },
    orderBy: { updatedAt: "desc" },
  });
  if (existing) return existing;

  return prisma.chatSession.create({
    data: { userId: args.userId, contractId: args.contractId },
  });
}

export async function appendMessages(args: {
  chatSessionId: string;
  userText: string;
  assistantText: string;
  assistantParts?: unknown;
  citedChunkIds: string[];
  promptTokens: number;
  completionTokens: number;
  finishReason?: string;
}): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.message.create({
      data: {
        chatSessionId: args.chatSessionId,
        role: "USER",
        content: args.userText,
      },
    });

    const assistantMessage = await tx.message.create({
      data: {
        chatSessionId: args.chatSessionId,
        role: "ASSISTANT",
        content: args.assistantText,
        parts: args.assistantParts as never,
        inputTokens: args.promptTokens,
        outputTokens: args.completionTokens,
        finishReason: args.finishReason,
      },
    });

    if (args.citedChunkIds.length > 0) {
      await tx.messageCitation.createMany({
        data: args.citedChunkIds.map((chunkId, rank) => ({
          messageId: assistantMessage.id,
          chunkId,
          rank,
        })),
        skipDuplicates: true,
      });
    }

    await tx.chatSession.update({
      where: { id: args.chatSessionId },
      data: { updatedAt: new Date() },
    });
  });
}
