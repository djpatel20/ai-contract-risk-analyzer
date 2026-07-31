"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useContractStatus } from "@/hooks/use-contracts";
import { StatusBadge } from "@/components/contracts/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";

const STEP_PROGRESS: Record<string, number> = {
  UPLOADED: 10,
  EXTRACTING: 35,
  CHUNKING: 60,
  EMBEDDING: 85,
  READY: 100,
  FAILED: 100,
  NEEDS_OCR: 100,
};

export function ProcessingStatus({ contractId, initialStatus }: { contractId: string; initialStatus: string }) {
  const router = useRouter();
  const { data } = useContractStatus(contractId);
  const status = data?.status ?? initialStatus;
  const errorMessage = data?.errorMessage;
  const hasRefreshed = useRef(false);

  const isProcessing = status !== "READY" && status !== "FAILED" && status !== "NEEDS_OCR";

  // Refresh server-rendered data (summary/risks/chat) once processing
  // completes — exactly once, not on every poll while already READY.
  useEffect(() => {
    if (status === "READY" && !hasRefreshed.current) {
      hasRefreshed.current = true;
      router.refresh();
    }
  }, [status, router]);

  if (status === "READY") return null;

  return (
    <Alert>
      <div className="flex items-center gap-2">
        {isProcessing && <Loader2 className="h-4 w-4 animate-spin" />}
        <AlertTitle className="flex items-center gap-2">
          <StatusBadge status={status as never} />
        </AlertTitle>
      </div>
      <AlertDescription className="mt-2 space-y-2">
        <Progress value={STEP_PROGRESS[status] ?? 0} />
        {status === "NEEDS_OCR" && (
          <p>This document appears to be scanned/image-only and has no extractable text.</p>
        )}
        {status === "FAILED" && <p>{errorMessage ?? "Processing failed."}</p>}
        {isProcessing && <p>This can take a minute for longer contracts.</p>}
      </AlertDescription>
    </Alert>
  );
}
