import Link from "next/link";
import type { Metadata } from "next";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DOCS } from "@/lib/docs-content";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Guides for using the AI Contract Risk Analyzer.",
};

export default function DocsIndexPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24">
      <h1 className="mb-8 text-4xl font-bold tracking-tight">Documentation</h1>
      <div className="space-y-4">
        {DOCS.map((doc) => (
          <Link key={doc.slug} href={`/docs/${doc.slug}`}>
            <Card className="transition-colors hover:bg-accent">
              <CardHeader>
                <CardTitle>{doc.title}</CardTitle>
                <CardDescription>{doc.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
