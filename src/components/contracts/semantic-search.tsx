"use client";

import { useState } from "react";
import { Search, Loader2 } from "lucide-react";
import { useSemanticSearch } from "@/hooks/use-search";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function SemanticSearch({ contractId }: { contractId: string }) {
  const [query, setQuery] = useState("");
  const search = useSemanticSearch(contractId);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    search.mutate(query);
  }

  const results = search.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Search this contract</CardTitle>
        <CardDescription>
          Search by meaning, not just keywords — e.g. &ldquo;late payment&rdquo; also finds &ldquo;delayed
          invoice&rdquo;.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. late payment penalty"
          />
          <Button type="submit" disabled={search.isPending || !query.trim()}>
            {search.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </Button>
        </form>

        {search.isError && <p className="text-sm text-destructive">{search.error.message}</p>}

        {results.length > 0 && (
          <div className="space-y-3">
            {results.map((r) => (
              <div key={r.chunkId} className="rounded-lg border p-3">
                <div className="mb-1 flex items-center gap-2">
                  {r.clauseRef && <Badge variant="outline">{r.clauseRef}</Badge>}
                  {r.heading && <span className="text-xs text-muted-foreground">{r.heading}</span>}
                  <span className="ml-auto text-xs text-muted-foreground">
                    {Math.round(r.score * 100)}% match
                  </span>
                </div>
                <p className="text-sm">{r.content}</p>
              </div>
            ))}
          </div>
        )}

        {search.isSuccess && results.length === 0 && (
          <p className="text-sm text-muted-foreground">No matching clauses found.</p>
        )}
      </CardContent>
    </Card>
  );
}
