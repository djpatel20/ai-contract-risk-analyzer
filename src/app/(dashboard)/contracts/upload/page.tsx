import type { Metadata } from "next";
import { Dropzone } from "@/components/contracts/dropzone";

export const metadata: Metadata = { title: "Upload contract" };

export default function UploadContractPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Upload a contract</h1>
        <p className="text-muted-foreground">
          We&apos;ll extract the text, chunk it, and generate embeddings automatically.
        </p>
      </div>
      <Dropzone />
    </div>
  );
}
