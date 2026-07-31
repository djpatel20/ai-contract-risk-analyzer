import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireContractAccess } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { StatusBadge } from "@/components/contracts/status-badge";
import { ProcessingStatus } from "@/components/contracts/processing-status";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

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
    include: {
      versions: { where: { isCurrent: true }, take: 1 },
      summaries: { orderBy: { createdAt: "desc" }, take: 1 },
      risks: { orderBy: { severity: "desc" } },
    },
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
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
            <CardDescription>
              {contract.summaries[0]
                ? "AI-generated executive summary."
                : "Not generated yet."}
            </CardDescription>
          </CardHeader>
          {contract.summaries[0] && (
            <CardContent>
              <p className="text-sm leading-relaxed">{contract.summaries[0].executiveSummary}</p>
            </CardContent>
          )}
        </Card>
      )}
    </div>
  );
}
