import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth-guards";
import { StatsWidget } from "@/components/dashboard/stats-widget";
import { RecentContractsWidget } from "@/components/dashboard/recent-contracts-widget";
import { RecentActivityWidget } from "@/components/dashboard/recent-activity-widget";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground">An overview of your contracts and activity.</p>
      </div>

      <Suspense fallback={<StatsWidgetSkeleton />}>
        <StatsWidget userId={user.id} />
      </Suspense>

      <div className="grid gap-6 lg:grid-cols-2">
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <RecentContractsWidget userId={user.id} />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <RecentActivityWidget userId={user.id} />
        </Suspense>
      </div>
    </div>
  );
}

function StatsWidgetSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-24 w-full" />
      ))}
    </div>
  );
}
