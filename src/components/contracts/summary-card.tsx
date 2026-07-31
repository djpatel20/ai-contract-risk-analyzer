"use client";

import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSummary, useGenerateSummary } from "@/hooks/use-analysis";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardAction } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function SummaryCard({ contractId }: { contractId: string }) {
  const { data, isLoading } = useSummary(contractId);
  const generate = useGenerateSummary(contractId);

  const summary = data?.summary;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Executive summary</CardTitle>
        <CardDescription>
          {summary ? "AI-generated overview of this contract." : "Not generated yet."}
        </CardDescription>
        <CardAction>
          <Button
            size="sm"
            variant={summary ? "outline" : "default"}
            disabled={generate.isPending}
            onClick={() =>
              generate.mutate(Boolean(summary), {
                onError: (err) => toast.error(err.message),
              })
            }
          >
            {generate.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {summary ? "Regenerate" : "Generate"}
          </Button>
        </CardAction>
      </CardHeader>
      {isLoading && (
        <CardContent className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </CardContent>
      )}
      {summary && (
        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed">{summary.executiveSummary}</p>
          <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Contract type</dt>
              <dd>{summary.contractType || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Effective date</dt>
              <dd>{summary.effectiveDate || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Governing law</dt>
              <dd>{summary.governingLaw || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Term</dt>
              <dd>{summary.termDescription || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Renewal</dt>
              <dd>{summary.renewalTerms || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Total value</dt>
              <dd>{summary.totalValue || "—"}</dd>
            </div>
          </dl>
        </CardContent>
      )}
    </Card>
  );
}
