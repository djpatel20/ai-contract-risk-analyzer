import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireContractAccessApi } from "@/lib/auth-guards";
import { ensureChatSession } from "@/services/chat.service";
import { toErrorResponse } from "@/lib/errors";

export const runtime = "nodejs";

// Ensures a chat session exists for this contract and returns its prior
// messages, formatted as UIMessage-shaped objects for client hydration.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { userId } = await requireContractAccessApi(id);

    const session = await ensureChatSession({ userId, contractId: id });
    const messages = await prisma.message.findMany({
      where: { chatSessionId: session.id },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      chatSessionId: session.id,
      messages: messages.map((m) => ({
        id: m.id,
        role: m.role.toLowerCase(),
        parts: (m.parts as unknown) ?? [{ type: "text", text: m.content }],
      })),
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
