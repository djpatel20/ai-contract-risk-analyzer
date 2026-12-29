"use client";

import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSummary, useGenerateSummary } from "@/hooks/use-analysis";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardAction } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface PartyItem {
  name: string;
  role: string;
}

interface ObligationItem {
  party: string;
  obligation: string;
  clauseRef?: string;
}

interface KeyDateItem {
  label: string;
  date: string;
  clauseRef?: string;
}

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
        <CardContent className="space-y-5">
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

          {Array.isArray(summary.parties) && summary.parties.length > 0 && (
            <div className="space-y-2 border-t pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Parties
              </h3>
              <div className="flex flex-wrap gap-2">
                {(summary.parties as unknown as PartyItem[]).map((p, i) => (
                  <Badge key={i} variant="secondary">
                    {p.name} ({p.role})
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {Array.isArray(summary.keyDates) && summary.keyDates.length > 0 && (
            <div className="space-y-2 border-t pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Key dates
              </h3>
              <ul className="space-y-1.5 text-sm">
                {(summary.keyDates as unknown as KeyDateItem[]).map((d, i) => (
                  <li key={i} className="flex items-baseline justify-between gap-2">
                    <span className="text-muted-foreground">{d.label}</span>
                    <span className="font-medium">
                      {d.date}
                      {d.clauseRef ? ` (${d.clauseRef})` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {Array.isArray(summary.keyObligations) && summary.keyObligations.length > 0 && (
            <div className="space-y-2 border-t pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Key obligations
              </h3>
              <ul className="space-y-2 text-sm">
                {(summary.keyObligations as unknown as ObligationItem[]).map((o, i) => (
                  <li key={i} className="rounded-md bg-muted/50 p-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{o.party}</span>
                      {o.clauseRef && <span>{o.clauseRef}</span>}
                    </div>
                    <p className="mt-1">{o.obligation}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}
