"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ContractSummary, RiskFinding } from "@prisma/client";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

export function useSummary(contractId: string) {
  return useQuery({
    queryKey: ["contracts", contractId, "summary"],
    queryFn: () => fetchJson<{ summary: ContractSummary | null }>(`/api/contracts/${contractId}/summary`),
  });
}

export function useGenerateSummary(contractId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (force?: boolean) =>
      fetchJson<{ summary: ContractSummary }>(`/api/contracts/${contractId}/summary${force ? "?force=true" : ""}`, {
        method: "POST",
      }),
    onSuccess: (data) => queryClient.setQueryData(["contracts", contractId, "summary"], data),
  });
}

export function useRisks(contractId: string) {
  return useQuery({
    queryKey: ["contracts", contractId, "risks"],
    queryFn: () => fetchJson<{ risks: RiskFinding[] }>(`/api/contracts/${contractId}/risks`),
  });
}

export function useAnalyzeRisks(contractId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (force?: boolean) =>
      fetchJson<{ risks: RiskFinding[] }>(`/api/contracts/${contractId}/risks${force ? "?force=true" : ""}`, {
        method: "POST",
      }),
    onSuccess: (data) => queryClient.setQueryData(["contracts", contractId, "risks"], data),
  });
}

export function useToggleRiskDismissed(contractId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ riskId, dismissed }: { riskId: string; dismissed: boolean }) =>
      fetchJson<{ risk: RiskFinding }>(`/api/contracts/${contractId}/risks/${riskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dismissed }),
      }),
    onSuccess: ({ risk }) => {
      queryClient.setQueryData<{ risks: RiskFinding[] }>(["contracts", contractId, "risks"], (prev) =>
        prev ? { risks: prev.risks.map((r) => (r.id === risk.id ? risk : r)) } : prev,
      );
    },
  });
}
