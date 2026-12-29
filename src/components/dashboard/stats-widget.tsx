import { FileText, MessageSquare, HardDrive, Sparkles, ShieldAlert } from "lucide-react";
import { getDashboardStats } from "@/services/dashboard.service";
import { StatCard } from "@/components/dashboard/stat-card";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function riskLabel(score: number): string {
  if (score === 0) return "No findings";
  if (score < 25) return "Low";
  if (score < 50) return "Medium";
  if (score < 75) return "High";
  return "Critical";
}

export async function StatsWidget({ userId }: { userId: string }) {
  const stats = await getDashboardStats(userId);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <StatCard
        label="Total contracts"
        value={String(stats.totalContracts)}
        icon={FileText}
        accentClass="bg-[#60a5fa]"
      />
      <StatCard
        label="Total chats"
        value={String(stats.totalChats)}
        icon={MessageSquare}
        accentClass="bg-[#22d3ee]"
      />
      <StatCard
        label="Storage used"
        value={formatBytes(stats.storageUsedBytes)}
        icon={HardDrive}
        accentClass="bg-[#fbbf24]"
      />
      <StatCard
        label="AI tokens used"
        value={stats.aiTokensUsed.toLocaleString()}
        icon={Sparkles}
        accentClass="bg-[#34d399]"
      />
      <StatCard
        label="Risk score"
        value={stats.riskScore > 0 ? String(stats.riskScore) : "—"}
        hint={riskLabel(stats.riskScore)}
        icon={ShieldAlert}
        accentClass="bg-[#f87171]"
      />
    </div>
  );
}
