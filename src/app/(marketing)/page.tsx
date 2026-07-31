import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ShieldAlert, MessageSquareText, GitCompareArrows } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "AI Contract Risk Analyzer — Understand any contract in minutes",
  description:
    "Upload legal contracts and get an instant AI-powered summary, risk analysis, and chat interface backed by retrieval-augmented generation.",
  openGraph: {
    title: "AI Contract Risk Analyzer",
    description:
      "Upload legal contracts and get an instant AI-powered summary, risk analysis, and chat interface.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Contract Risk Analyzer",
    description:
      "Upload legal contracts and get an instant AI-powered summary, risk analysis, and chat interface.",
  },
};

const FEATURES = [
  {
    icon: ShieldAlert,
    title: "Risk detection",
    description:
      "Automatically flags unlimited liability, auto-renewal, hidden fees, missing termination clauses, and more — with severity and a suggested redline.",
  },
  {
    icon: MessageSquareText,
    title: "Chat with your contract",
    description:
      "Ask \"can I terminate early?\" or \"what are the payment terms?\" and get grounded answers with citations back to the exact clause.",
  },
  {
    icon: GitCompareArrows,
    title: "Compare versions",
    description: "See what changed between contract versions — added, removed, and modified clauses at a glance.",
  },
];

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="flex flex-col items-center gap-6 py-24 text-center">
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
          Understand any contract in minutes, not hours
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Upload a PDF or DOCX contract and get an AI-generated summary, a risk report, and a chat
          interface grounded in the actual document — never a hallucinated clause.
        </p>
        <div className="flex gap-3">
          <Button size="lg" asChild>
            <Link href="/register">
              Get started free <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/pricing">See pricing</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-6 pb-24 sm:grid-cols-3">
        {FEATURES.map((feature) => (
          <Card key={feature.title}>
            <CardHeader>
              <feature.icon className="mb-2 h-6 w-6 text-primary" />
              <CardTitle>{feature.title}</CardTitle>
              <CardDescription>{feature.description}</CardDescription>
            </CardHeader>
            <CardContent />
          </Card>
        ))}
      </section>
    </div>
  );
}
