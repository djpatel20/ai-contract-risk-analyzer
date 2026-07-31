import Link from "next/link";
import type { Metadata } from "next";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContractsTable } from "@/components/contracts/contracts-table";

export const metadata: Metadata = { title: "Contracts" };

export default function ContractsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Contracts</h1>
          <p className="text-muted-foreground">Upload and manage your contracts.</p>
        </div>
        <Button asChild>
          <Link href="/contracts/upload">
            <Upload className="mr-2 h-4 w-4" />
            Upload
          </Link>
        </Button>
      </div>
      <ContractsTable />
    </div>
  );
}
