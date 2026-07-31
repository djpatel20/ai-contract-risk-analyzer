import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DOCS, getDocBySlug } from "@/lib/docs-content";

export function generateStaticParams() {
  return DOCS.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) return { title: "Not found" };
  return { title: doc.title, description: doc.description };
}

export default async function DocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-24">
      <h1 className="mb-2 text-4xl font-bold tracking-tight">{doc.title}</h1>
      <p className="mb-8 text-muted-foreground">{doc.description}</p>
      <div className="space-y-4 text-sm leading-relaxed">
        {doc.body.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
}
