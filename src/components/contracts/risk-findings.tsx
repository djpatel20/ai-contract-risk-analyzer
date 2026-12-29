"use client";

import { useState } from "react";
import { ShieldAlert, Loader2, Download, EyeOff, Eye } from "lucide-react";
import { toast } from "sonner";
import { useRisks, useAnalyzeRisks, useToggleRiskDismissed } from "@/hooks/use-analysis";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardAction } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { RiskFinding, RiskSeverity } from "@prisma/client";

const SEVERITY_STYLES: Record<RiskSeverity, string> = {
  INFO: "bg-muted text-muted-foreground",
  LOW: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  MEDIUM: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  HIGH: "bg-orange-500/15 text-orange-600 dark:text-orange-400",
  CRITICAL: "bg-destructive/15 text-destructive",
};

function exportMarkdown(risks: RiskFinding[]) {
  const lines = [
    "# Contract Risk Report",
    "",
    ...risks.flatMap((r) => [
      `## [${r.severity}] ${r.title}`,
      `- **Category:** ${r.category.replace(/_/g, " ")}`,
      ...(r.clauseRef ? [`- **Clause:** ${r.clauseRef}`] : []),
      "",
      r.description,
      ...(r.recommendation ? ["", `**Recommendation:** ${r.recommendation}`] : []),
      ...(r.quotedText ? ["", `> "${r.quotedText}"`] : []),
      "",
      "---",
      "",
    ]),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "risk-report.md";
  a.click();
  URL.revokeObjectURL(url);
}

export function RiskFindings({ contractId }: { contractId: string }) {
  const { data, isLoading } = useRisks(contractId);
  const analyze = useAnalyzeRisks(contractId);
  const toggleDismiss = useToggleRiskDismissed(contractId);
  const [showDismissed, setShowDismissed] = useState(false);
  const [severityFilter, setSeverityFilter] = useState<"ALL" | RiskSeverity>("ALL");

  const allRisks = data?.risks ?? [];
  const activeCount = allRisks.filter((r) => !r.dismissed).length;
  const dismissedCount = allRisks.length - activeCount;
  const visibleByDismiss = showDismissed ? allRisks : allRisks.filter((r) => !r.dismissed);
  const risks =
    severityFilter === "ALL"
      ? visibleByDismiss
      : visibleByDismiss.filter((r) => r.severity === severityFilter);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Risk findings</CardTitle>
        <CardDescription>
          {allRisks.length > 0
            ? `${activeCount} active finding(s)${dismissedCount > 0 ? `, ${dismissedCount} dismissed` : ""}.`
            : "Not analyzed yet."}
        </CardDescription>
        <CardAction className="flex items-center gap-2">
          {allRisks.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => exportMarkdown(risks)}
              title="Export visible findings as Markdown"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" />
              Export
            </Button>
          )}
          <Button
            size="sm"
            variant={allRisks.length > 0 ? "outline" : "default"}
            disabled={analyze.isPending}
            onClick={() =>
              analyze.mutate(allRisks.length > 0, {
                onError: (err) => toast.error(err.message),
              })
            }
          >
            {analyze.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <ShieldAlert className="mr-2 h-4 w-4" />
            )}
            {allRisks.length > 0 ? "Re-analyze" : "Analyze risks"}
          </Button>
        </CardAction>
      </CardHeader>
      {isLoading && (
        <CardContent className="space-y-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </CardContent>
      )}
      {allRisks.length > 0 && (
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"] as const).map((sev) => {
                const count =
                  sev === "ALL"
                    ? visibleByDismiss.length
                    : visibleByDismiss.filter((r) => r.severity === sev).length;
                if (sev !== "ALL" && count === 0) return null;
                return (
                  <Button
                    key={sev}
                    size="sm"
                    variant={severityFilter === sev ? "default" : "outline"}
                    className="h-7 px-2.5 text-xs"
                    onClick={() => setSeverityFilter(sev)}
                  >
                    {sev === "ALL" ? "All" : sev} ({count})
                  </Button>
                );
              })}
            </div>
            {dismissedCount > 0 && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs"
                onClick={() => setShowDismissed((v) => !v)}
              >
                {showDismissed ? "Hide dismissed" : `Show dismissed (${dismissedCount})`}
              </Button>
            )}
          </div>
          {risks.map((risk) => (
            <div
              key={risk.id}
              className={cn("rounded-lg border p-4", risk.dismissed && "opacity-60")}
            >
              <div className="mb-2 flex items-center gap-2">
                <Badge className={cn("border-0", SEVERITY_STYLES[risk.severity])}>
                  {risk.severity}
                </Badge>
                <Badge variant="outline">{risk.category.replace(/_/g, " ")}</Badge>
                {risk.clauseRef && (
                  <span className="text-xs text-muted-foreground">{risk.clauseRef}</span>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-auto h-7 px-2 text-xs text-muted-foreground"
                  disabled={toggleDismiss.isPending}
                  onClick={() =>
                    toggleDismiss.mutate(
                      { riskId: risk.id, dismissed: !risk.dismissed },
                      { onError: (err) => toast.error(err.message) },
                    )
                  }
                >
                  {risk.dismissed ? (
                    <>
                      <Eye className="mr-1 h-3.5 w-3.5" /> Restore
                    </>
                  ) : (
                    <>
                      <EyeOff className="mr-1 h-3.5 w-3.5" /> Dismiss
                    </>
                  )}
                </Button>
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
