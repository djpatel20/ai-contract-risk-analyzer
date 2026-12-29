import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Upload, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/lib/auth-guards";
import { StatsWidget } from "@/components/dashboard/stats-widget";
import { RecentContractsWidget } from "@/components/dashboard/recent-contracts-widget";
import { RecentActivityWidget } from "@/components/dashboard/recent-activity-widget";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <Card className="bg-[#0f172a] text-white shadow-[5px_5px_0px_0px_var(--border)] dark:bg-[#1e293b]">
        <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#0f172a] bg-secondary px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-[#0f172a]">
              <Sparkles className="h-3 w-3" />
              Workspace
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome back{user.name ? `, ${user.name.split(" ")[0]}` : ""}
            </h1>
            <p className="text-sm font-medium text-slate-300">
              Upload a contract to get instant risk findings, redlines, and grounded AI chat.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/contracts/upload">
                <Upload className="mr-2 h-4 w-4" />
                Upload contract
              </Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/settings/billing">Billing &amp; Plan</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Suspense fallback={<StatsWidgetSkeleton />}>
        <StatsWidget userId={user.id} />
      </Suspense>

      <div className="grid gap-6 lg:grid-cols-2">
        <Suspense fallback={<RecentContractsSkeleton />}>
          <RecentContractsWidget userId={user.id} />
        </Suspense>
        <Suspense fallback={<RecentActivitySkeleton />}>
          <RecentActivityWidget userId={user.id} />
        </Suspense>
      </div>
    </div>
  );
}

function RecentContractsSkeleton() {
  return (
    <Card>
      <CardContent className="space-y-4">
        <Skeleton className="h-5 w-32" />
        <div className="divide-y">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between py-2.5">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-5 w-16" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function RecentActivitySkeleton() {
  return (
    <Card>
      <CardContent className="space-y-4">
        <Skeleton className="h-5 w-32" />
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-48" />
              </div>
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function StatsWidgetSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Card key={i} className="overflow-hidden py-0">
          <div className="h-2 w-full border-b-2 border-border bg-muted" />
          <CardContent className="flex items-center gap-4 py-5">
            <Skeleton className="h-11 w-11 shrink-0" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-12" />
              <Skeleton className="h-3 w-24" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
