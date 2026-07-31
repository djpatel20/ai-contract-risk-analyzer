"use client";

import { useQuery } from "@tanstack/react-query";
import type { UIMessage } from "ai";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

export function useChatSession(contractId: string) {
  return useQuery({
    queryKey: ["contracts", contractId, "chat-session"],
    queryFn: () =>
      fetchJson<{ chatSessionId: string; messages: UIMessage[] }>(`/api/contracts/${contractId}/chat`),
  });
}
