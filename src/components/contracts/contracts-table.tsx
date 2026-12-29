"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, Search, Upload } from "lucide-react";
import { useContracts } from "@/hooks/use-contracts";
import { StatusBadge } from "@/components/contracts/status-badge";
import { ContractActions } from "@/components/contracts/contract-actions";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ContractsTable() {
  const { data, isLoading, error } = useContracts();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "READY" | "PROCESSING" | "FAILED">("ALL");

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-10 w-full max-w-sm" />
          <div className="flex gap-1.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-20" />
            ))}
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Format</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                <TableCell><Skeleton className="h-4 w-14" /></TableCell>
                <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                <TableCell><Skeleton className="h-7 w-7" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-destructive">Failed to load contracts: {error.message}</p>;
  }

  const contracts = data?.contracts ?? [];
  const filtered = contracts.filter((c) => {
    const matchesQuery =
      !query.trim() || c.title.toLowerCase().includes(query.trim().toLowerCase());
    if (!matchesQuery) return false;
    if (statusFilter === "READY") return c.status === "READY";
    if (statusFilter === "FAILED") return c.status === "FAILED" || c.status === "NEEDS_OCR";
    if (statusFilter === "PROCESSING") {
      return c.status !== "READY" && c.status !== "FAILED" && c.status !== "NEEDS_OCR";
    }
    return true;
  });

  if (contracts.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed py-16 text-center">
        <FileText className="h-10 w-10 text-muted-foreground" />
        <div>
          <p className="font-medium">No contracts yet</p>
          <p className="text-sm text-muted-foreground">Upload your first contract to get started.</p>
        </div>
        <Button asChild>
          <Link href="/contracts/upload">
            <Upload className="mr-2 h-4 w-4" />
            Upload contract
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter contracts by title..."
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "READY", "PROCESSING", "FAILED"] as const).map((status) => (
            <Button
              key={status}
              size="sm"
              variant={statusFilter === status ? "default" : "outline"}
              onClick={() => setStatusFilter(status)}
            >
              {status === "ALL" ? "All" : status.charAt(0) + status.slice(1).toLowerCase()}
            </Button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
          No contracts match your filter.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Format</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Uploaded</TableHead>
              <TableHead className="w-12 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((contract) => {
              const version = contract.versions[0];
              return (
                <TableRow key={contract.id}>
                  <TableCell>
                    <Link href={`/contracts/${contract.id}`} className="font-medium hover:underline">
                      {contract.title}
                    </Link>
                  </TableCell>
                  <TableCell>{version?.sourceFormat ?? "—"}</TableCell>
                  <TableCell>{version ? formatSize(version.fileSize) : "—"}</TableCell>
                  <TableCell>
                    <StatusBadge status={contract.status} />
                  </TableCell>
                  <TableCell>{new Date(contract.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <ContractActions contractId={contract.id} currentTitle={contract.title} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
