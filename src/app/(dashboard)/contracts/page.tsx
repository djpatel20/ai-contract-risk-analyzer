import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contracts" };

export default function ContractsPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Contracts</h1>
      <p className="mt-2 text-muted-foreground">Upload and manage your contracts here.</p>
    </div>
  );
}
