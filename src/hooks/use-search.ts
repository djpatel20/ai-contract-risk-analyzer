"use client";

import { useMutation } from "@tanstack/react-query";
import type { RetrievedChunk } from "@/types/contract";

export function useSemanticSearch(contractId: string) {
  return useMutation({
    mutationFn: async (query: string) => {
      const res = await fetch(`/api/contracts/${contractId}/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, k: 10 }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `Request failed: ${res.status}`);
      }
      const data: { results: RetrievedChunk[] } = await res.json();
      return data.results;
    },
  });
}
