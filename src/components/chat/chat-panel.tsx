"use client";

import { useChatSession } from "@/hooks/use-chat-session";
import { ChatBox } from "@/components/chat/chat-box";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ChatPanel({ contractId }: { contractId: string }) {
  const { data, isLoading, error } = useChatSession(contractId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Chat</CardTitle>
        <CardDescription>Ask questions grounded in this contract, with citations.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading && <Skeleton className="h-[600px] w-full" />}
        {error && <p className="text-sm text-destructive">Failed to load chat: {error.message}</p>}
        {data && (
          <ChatBox
            contractId={contractId}
            chatSessionId={data.chatSessionId}
            initialMessages={data.messages}
          />
        )}
      </CardContent>
    </Card>
  );
}
