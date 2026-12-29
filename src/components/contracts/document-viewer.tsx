"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function DocumentViewer({ text }: { text: string | null }) {
  const [query, setQuery] = useState("");

  const { segments, matchCount } = useMemo(() => {
    if (!text) return { segments: [{ text: "No extracted text available.", match: false }], matchCount: 0 };
    const q = query.trim();
    if (!q) return { segments: [{ text, match: false }], matchCount: 0 };

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(${escaped})`, "gi");
    const parts = text.split(regex);
    let count = 0;
    const mapped = parts.map((part, i) => {
      const isMatch = i % 2 === 1;
      if (isMatch) count++;
      return { text: part, match: isMatch };
    });
    return { segments: mapped, matchCount: count };
  }, [text, query]);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>Extracted text</CardTitle>
        <div className="flex items-center gap-2">
          {query.trim() && (
            <span className="text-xs text-muted-foreground">{matchCount} match(es)</span>
          )}
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find in document..."
              className="pl-9"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <pre className="max-h-[640px] overflow-y-auto whitespace-pre-wrap rounded-md bg-muted p-4 font-sans text-sm leading-relaxed">
          {segments.map((seg, i) =>
            seg.match ? (
              <mark key={i} className="rounded bg-amber-300/70 px-0.5 text-foreground dark:bg-amber-500/40">
                {seg.text}
              </mark>
            ) : (
              <span key={i}>{seg.text}</span>
            ),
          )}
        </pre>
      </CardContent>
    </Card>
  );
}
