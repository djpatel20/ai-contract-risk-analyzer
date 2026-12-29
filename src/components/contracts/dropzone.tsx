"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useUploadContract } from "@/hooks/use-contracts";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export function Dropzone() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const upload = useUploadContract();

  const busy = upload.isPending;

  const handleFile = useCallback(
    async (file: File) => {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        toast.error("Only PDF and DOCX files are supported.");
        return;
      }

      try {
        const { contractId } = await upload.mutateAsync(file);
        // Fire with keepalive so navigating away doesn't abort the request.
        void fetch(`/api/contracts/${contractId}/process`, {
          method: "POST",
          keepalive: true,
        }).catch(() => {});
        router.push(`/contracts/${contractId}`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Upload failed.");
      }
    },
    [upload, router],
  );

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-border p-16 text-center shadow-[4px_4px_0px_0px_var(--border)] transition-colors",
        dragging ? "bg-primary/25" : "bg-card",
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) void handleFile(file);
      }}
    >
      {busy ? (
        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
      ) : (
        <UploadCloud className="h-10 w-10 text-muted-foreground" />
      )}
      <div>
        <p className="font-medium">Drag and drop a contract here</p>
        <p className="text-sm text-muted-foreground">PDF or DOCX, up to 25MB</p>
      </div>
      <Button type="button" disabled={busy} onClick={() => inputRef.current?.click()}>
        <FileText className="mr-2 h-4 w-4" />
        {busy ? "Uploading..." : "Choose file"}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
    </div>
  );
}
