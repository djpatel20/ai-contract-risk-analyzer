"use client";

import { ShieldAlert, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRisks, useAnalyzeRisks } from "@/hooks/use-analysis";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardAction } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { RiskSeverity } from "@prisma/client";

const SEVERITY_STYLES: Record<RiskSeverity, string> = {
  INFO: "bg-muted text-muted-foreground",
  LOW: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  MEDIUM: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  HIGH: "bg-orange-500/15 text-orange-600 dark:text-orange-400",
  CRITICAL: "bg-destructive/15 text-destructive",
};

export function RiskFindings({ contractId }: { contractId: string }) {
  const { data, isLoading } = useRisks(contractId);
  const analyze = useAnalyzeRisks(contractId);

  const risks = data?.risks ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Risk findings</CardTitle>
        <CardDescription>
          {risks.length > 0 ? `${risks.length} finding(s) identified.` : "Not analyzed yet."}
        </CardDescription>
        <CardAction>
          <Button
            size="sm"
            variant={risks.length > 0 ? "outline" : "default"}
            disabled={analyze.isPending}
            onClick={() =>
              analyze.mutate(risks.length > 0, {
                onError: (err) => toast.error(err.message),
              })
            }
          >
            {analyze.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <ShieldAlert className="mr-2 h-4 w-4" />
            )}
            {risks.length > 0 ? "Re-analyze" : "Analyze risks"}
          </Button>
        </CardAction>
      </CardHeader>
      {isLoading && (
        <CardContent className="space-y-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </CardContent>
      )}
      {risks.length > 0 && (
        <CardContent className="space-y-4">
          {risks.map((risk) => (
            <div key={risk.id} className="rounded-lg border p-4">
              <div className="mb-2 flex items-center gap-2">
                <Badge className={cn("border-0", SEVERITY_STYLES[risk.severity])}>{risk.severity}</Badge>
                <Badge variant="outline">{risk.category.replace(/_/g, " ")}</Badge>
                {risk.clauseRef && <span className="text-xs text-muted-foreground">{risk.clauseRef}</span>}
              </div>
              <p className="font-medium">{risk.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{risk.description}</p>
              {risk.recommendation && (
                <p className="mt-2 text-sm">
                  <span className="font-medium">Recommendation: </span>
                  {risk.recommendation}
                </p>
              )}
              {risk.quotedText && (
                <blockquote className="mt-2 border-l-2 pl-3 text-xs italic text-muted-foreground">
                  &ldquo;{risk.quotedText}&rdquo;
                </blockquote>
              )}
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  );
}
