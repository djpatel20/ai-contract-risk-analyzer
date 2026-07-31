import { prisma } from "@/lib/db";

const SEVERITY_WEIGHT: Record<string, number> = {
  INFO: 0,
  LOW: 10,
  MEDIUM: 30,
  HIGH: 60,
  CRITICAL: 100,
};

export async function getDashboardStats(userId: string) {
  const [totalContracts, totalChats, versions, findings, messages] = await Promise.all([
    prisma.contract.count({ where: { userId } }),
    prisma.chatSession.count({ where: { userId } }),
    prisma.contractVersion.findMany({
      where: { contract: { userId }, isCurrent: true },
      select: { fileSize: true },
    }),
    prisma.riskFinding.findMany({
      where: { contract: { userId }, dismissed: false },
      select: { severity: true },
    }),
    prisma.message.findMany({
      where: { session: { userId } },
      select: { inputTokens: true, outputTokens: true },
    }),
  ]);

  const storageUsedBytes = versions.reduce((sum, v) => sum + v.fileSize, 0);

  const aiTokensUsed = messages.reduce(
    (sum, m) => sum + (m.inputTokens ?? 0) + (m.outputTokens ?? 0),
    0,
  );

  const riskScore =
    findings.length === 0
      ? 0
      : Math.round(
          findings.reduce((sum, f) => sum + (SEVERITY_WEIGHT[f.severity] ?? 0), 0) / findings.length,
        );

  return { totalContracts, totalChats, storageUsedBytes, aiTokensUsed, riskScore, findingCount: findings.length };
}

export async function getRecentContracts(userId: string, limit = 5) {
  return prisma.contract.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: { id: true, title: true, status: true, createdAt: true },
  });
}

interface ActivityItem {
  id: string;
  label: string;
  detail: string;
  timestamp: Date;
}

export async function getRecentActivity(userId: string, limit = 10): Promise<ActivityItem[]> {
  const [contracts, summaries, risks] = await Promise.all([
    prisma.contract.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: limit,
      select: { id: true, title: true, status: true, updatedAt: true },
    }),
    prisma.contractSummary.findMany({
      where: { contract: { userId } },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: { id: true, contractId: true, contract: { select: { title: true } }, createdAt: true },
    }),
    prisma.riskFinding.findMany({
      where: { contract: { userId } },
      orderBy: { createdAt: "desc" },
      take: limit,
      distinct: ["contractVersionId"],
      select: { id: true, contractId: true, contract: { select: { title: true } }, createdAt: true },
    }),
  ]);

  const items: ActivityItem[] = [
    ...contracts.map((c) => ({
      id: `contract-${c.id}`,
      label: c.title,
      detail: `Contract status: ${c.status}`,
      timestamp: c.updatedAt,
    })),
    ...summaries.map((s) => ({
      id: `summary-${s.id}`,
      label: s.contract.title,
      detail: "Summary generated",
      timestamp: s.createdAt,
    })),
    ...risks.map((r) => ({
      id: `risk-${r.id}`,
      label: r.contract.title,
      detail: "Risk analysis completed",
      timestamp: r.createdAt,
    })),
  ];

  return items.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, limit);
}
