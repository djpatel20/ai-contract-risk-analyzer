"use client";

import Link from "next/link";
import { FileText, Upload } from "lucide-react";
import { useContracts } from "@/hooks/use-contracts";
import { StatusBadge } from "@/components/contracts/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ContractsTable() {
  const { data, isLoading, error } = useContracts();

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-destructive">Failed to load contracts: {error.message}</p>;
  }

  const contracts = data?.contracts ?? [];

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
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Format</TableHead>
          <TableHead>Size</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Uploaded</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {contracts.map((contract) => {
          const version = contract.versions[0];
          return (
            <TableRow key={contract.id} className="cursor-pointer">
              <TableCell>
                <Link href={`/contracts/${contract.id}`} className="hover:underline">
                  {contract.title}
                </Link>
              </TableCell>
              <TableCell>{version?.sourceFormat ?? "—"}</TableCell>
              <TableCell>{version ? formatSize(version.fileSize) : "—"}</TableCell>
              <TableCell>
                <StatusBadge status={contract.status} />
              </TableCell>
              <TableCell>{new Date(contract.createdAt).toLocaleDateString()}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
