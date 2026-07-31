import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireContractAccess } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { StatusBadge } from "@/components/contracts/status-badge";
import { ProcessingStatus } from "@/components/contracts/processing-status";
import { SummaryCard } from "@/components/contracts/summary-card";
import { RiskFindings } from "@/components/contracts/risk-findings";
import { SemanticSearch } from "@/components/contracts/semantic-search";
import { ChatPanel } from "@/components/chat/chat-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const contract = await prisma.contract.findUnique({ where: { id }, select: { title: true } });
  return { title: contract?.title ?? "Contract" };
}

export default async function ContractDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireContractAccess(id);

  const contract = await prisma.contract.findUnique({
    where: { id },
    include: { versions: { where: { isCurrent: true }, take: 1 } },
  });
  if (!contract) notFound();

  const version = contract.versions[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{contract.title}</h1>
          <p className="text-sm text-muted-foreground">
            {version?.sourceFormat} &middot; {version?.fileName}
          </p>
        </div>
        <StatusBadge status={contract.status} />
      </div>

      <ProcessingStatus contractId={contract.id} initialStatus={contract.status} />

      {contract.status === "READY" && (
        <Tabs defaultValue="analysis">
          <TabsList>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="chat">Chat</TabsTrigger>
            <TabsTrigger value="search">Search</TabsTrigger>
          </TabsList>
          <TabsContent value="analysis" className="grid gap-6 lg:grid-cols-2">
            <SummaryCard contractId={contract.id} />
            <RiskFindings contractId={contract.id} />
          </TabsContent>
          <TabsContent value="chat">
            <ChatPanel contractId={contract.id} />
          </TabsContent>
          <TabsContent value="search">
            <SemanticSearch contractId={contract.id} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
