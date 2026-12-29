"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ContractStatus } from "@prisma/client";
import type { ContractListItem } from "@/types/api";

const TERMINAL_STATUSES: ContractStatus[] = ["READY", "FAILED", "NEEDS_OCR"];

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

export function useContracts() {
  return useQuery({
    queryKey: ["contracts"],
    queryFn: () => fetchJson<{ contracts: ContractListItem[] }>("/api/contracts"),
  });
}

export function useContractStatus(contractId: string) {
  return useQuery({
    queryKey: ["contracts", contractId, "status"],
    queryFn: () =>
      fetchJson<{ status: ContractStatus; errorMessage: string | null }>(
        `/api/contracts/${contractId}/status`,
      ),
    refetchInterval: (query) => (query.state.data && TERMINAL_STATUSES.includes(query.state.data.status) ? false : 2000),
  });
}

export function useUploadContract() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      return fetchJson<{ contractId: string; versionId: string; deduped: boolean }>("/api/contracts", {
        method: "POST",
        body: formData,
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["contracts"] }),
  });
}

export function useProcessContract() {
  return useMutation({
    mutationFn: (contractId: string) =>
      fetchJson(`/api/contracts/${contractId}/process`, { method: "POST" }),
  });
}

export function useRenameContract() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ contractId, title }: { contractId: string; title: string }) =>
      fetchJson<{ contract: { id: string; title: string } }>(`/api/contracts/${contractId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["contracts"] }),
  });
}

export function useDeleteContract() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (contractId: string) =>
      fetchJson<{ success: boolean }>(`/api/contracts/${contractId}`, {
        method: "DELETE",
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["contracts"] }),
  });
}
