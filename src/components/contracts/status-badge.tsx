import type { ContractStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const LABELS: Record<ContractStatus, string> = {
  UPLOADED: "Uploaded",
  EXTRACTING: "Extracting",
  CHUNKING: "Chunking",
  EMBEDDING: "Embedding",
  READY: "Ready",
  FAILED: "Failed",
  NEEDS_OCR: "Needs OCR",
};

const STYLES: Record<ContractStatus, string> = {
  UPLOADED: "bg-muted text-muted-foreground",
  EXTRACTING: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  CHUNKING: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  EMBEDDING: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  READY: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  FAILED: "bg-destructive/15 text-destructive",
  NEEDS_OCR: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
};

export function StatusBadge({ status }: { status: ContractStatus }) {
  return <Badge className={cn("border-0", STYLES[status])}>{LABELS[status]}</Badge>;
}
