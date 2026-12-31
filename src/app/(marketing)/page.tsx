import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  ArrowRight,
  ShieldAlert,
  MessageSquareText,
  GitCompareArrows,
  Sparkles,
  FileCheck2,
  UploadCloud,
  SearchCheck,
  CheckCircle2,
  Briefcase,
  Rocket,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "ClauseGuard — Understand any contract in minutes",
  description:
    "Upload legal contracts and get an instant AI-powered summary, risk analysis, and chat interface backed by retrieval-augmented generation.",
  openGraph: {
    title: "ClauseGuard",
    description:
      "Upload legal contracts and get an instant AI-powered summary, risk analysis, and chat interface.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ClauseGuard",
    description:
      "Upload legal contracts and get an instant AI-powered summary, risk analysis, and chat interface.",
  },
};

const FEATURES = [
  {
    icon: ShieldAlert,
    title: "Automated risk detection",
    description:
      "Flags unlimited liability, auto-renewal traps, hidden fees, and missing termination clauses — complete with severity ratings and suggested redlines.",
  },
  {
    icon: MessageSquareText,
    title: "Chat with your contract",
    description:
      "Ask \"can I terminate early?\" or \"what are the payment terms?\" and get grounded answers with citations back to the exact clause.",
  },
  {
    icon: GitCompareArrows,
    title: "Semantic clause search",
    description:
      "Jump straight to indemnity, IP ownership, or governing-law language across long agreements using vector-powered clause retrieval.",
  },
];

const STEPS = [
  {
    step: "01",
    icon: UploadCloud,
    title: "Upload PDF or DOCX",
    description: "Drop any MSA, NDA, SaaS agreement, or vendor contract up to 25MB.",
  },
  {
    step: "02",
    icon: SearchCheck,
    title: "AI extracts & scores risks",
    description: "Clauses are chunked, indexed with pgvector, and audited against legal risk patterns.",
  },
  {
    step: "03",
    icon: FileCheck2,
    title: "Review, chat & redline",
    description: "Inspect executive summaries, ask follow-up questions, and export redline wording.",
  },
];

const SAMPLE_FINDINGS = [
  {
    clause: "Section 9.2 · Limitation of Liability",
    severity: "Critical",
    badgeClass: "bg-destructive/15 text-destructive border-destructive/30",
    summary: "Uncapped indemnification for third-party IP claims with no mutual liability cap.",
  },
  {
    clause: "Section 4.1 · Term & Auto-Renewal",
    severity: "High",
    badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    summary: "12-month automatic renewal requiring 90 days prior written notice to cancel.",
  },
  {
    clause: "Section 6.4 · Payment Terms",
    severity: "Medium",
    badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30",
    summary: "Net-15 payment terms with 2.0% monthly late fee and unilateral price-increase clause.",
  },
];

const AUDIENCE = [
  {
    icon: Briefcase,
    title: "Freelancers & Consultants",
    description:
      "Spot one-sided IP grabs, Net-60 payment traps, and unlimited indemnity before signing client MSAs.",
  },
  {
    icon: Rocket,
    title: "Startup Founders",
    description:
      "Review SaaS vendor agreements, NDAs, and enterprise pilot contracts in minutes without waiting days on legal.",
  },
  {
    icon: Building2,
    title: "Agencies & Ops Teams",
    description:
      "Catch auto-renewal windows, hidden cancellation fees, and scope-creep clauses across every client deal.",
  },
];

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.06]"
      />

      <div className="mx-auto max-w-6xl px-4">
        {/* January 2027 Offer Banner */}
        <div className="pt-6">
          <Link
            href="/pricing"
            className="flex flex-wrap items-center justify-center gap-2 rounded-lg border-2 border-border bg-accent px-4 py-2.5 text-center text-xs font-extrabold tracking-wide text-[#0f172a] shadow-[4px_4px_0px_0px_var(--border)] transition-transform hover:-translate-y-0.5 sm:text-sm"
          >
            <span className="rounded border-2 border-[#0f172a] bg-white px-2 py-0.5 text-[11px] uppercase">
              Jan 2027 Offer
            </span>
            <span>
              New Year Launch Special: Unlimited Pro Contract Audits at{" "}
              <span className="underline decoration-2 underline-offset-4">₹199 / 30 days</span>{" "}
              (80% off ₹999)
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </div>

        {/* Hero */}
        <section className="grid items-center gap-10 pb-16 pt-12 lg:grid-cols-12 lg:pt-16">
          <div className="flex flex-col items-center gap-6 text-center lg:col-span-7 lg:items-start lg:text-left">
            <Badge className="gap-1.5 px-3.5 py-1 text-xs font-bold uppercase tracking-wide">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Powered Contract Intelligence
            </Badge>

            <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl xl:text-6xl">
              Understand any contract in{" "}
              <span className="inline-block -rotate-1 rounded-md border-2 border-border bg-primary px-3 py-0.5 text-primary-foreground shadow-[4px_4px_0px_0px_var(--border)]">
                minutes
              </span>
              , not hours
            </h1>

            <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
              Upload a PDF or DOCX contract and get an executive summary, a clause-by-clause risk
              report, and an AI chat grounded in the actual document — never a hallucinated clause.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1 lg:justify-start">
              <Button size="lg" asChild>
                <Link href="/register">
                  Get started free <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/pricing">See pricing</Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-xs text-muted-foreground lg:justify-start">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                PDF &amp; DOCX up to 25MB
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Exact clause citations
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Suggested redline language
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border-2 border-border bg-card shadow-[6px_6px_0px_0px_var(--border)]">
              <Image
                src="/images/hero-contract-audit.jpg"
                alt="ClauseGuard AI contract risk audit illustration"
                width={900}
                height={700}
                priority
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Neubrutalist Ticker Strip */}
        <section className="pb-14">
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-lg border-2 border-border bg-secondary px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#111111] shadow-[4px_4px_0px_0px_var(--border)] sm:justify-between">
            <span>Zero Hallucinations</span>
            <span>&bull;</span>
            <span>Verbatim Clause Citations</span>
            <span>&bull;</span>
            <span>PDF &amp; DOCX Support</span>
            <span>&bull;</span>
            <span>Instant Risk Score</span>
            <span>&bull;</span>
            <span>Razorpay Pro Ready</span>
          </div>
        </section>

        {/* Product preview mockup */}
        <section className="pb-24">
          <div className="overflow-hidden rounded-lg border-2 border-border bg-card shadow-[6px_6px_0px_0px_var(--border)]">
            <div className="flex items-center justify-between border-b-2 border-border bg-accent px-4 py-2.5 text-[#111111]">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full border-2 border-[#111111] bg-[#ff3b5c]" />
                <span className="h-3 w-3 rounded-full border-2 border-[#111111] bg-[#ffd84d]" />
                <span className="h-3 w-3 rounded-full border-2 border-[#111111] bg-[#a3e635]" />
              </div>
              <span className="font-mono text-xs font-bold">
                clauseguard / report
              </span>
              <Badge variant="outline" className="bg-white text-[#111111] text-[10px]">
                LIVE PREVIEW
              </Badge>
            </div>
            <div className="p-4 sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b-2 border-border pb-4 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold">Master_Services_Agreement_2026.pdf</span>
                  <Badge variant="secondary" className="text-[11px]">
                    READY
                  </Badge>
                </div>
                <p className="text-xs font-medium text-muted-foreground">
                  34 clauses indexed &middot; 3 risk findings &middot; Grounded RAG active
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-md border-2 border-border bg-primary/30 px-3.5 py-2 shadow-[2px_2px_0px_0px_var(--border)]">
                <div className="text-right">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Risk Score
                  </p>
                  <p className="text-lg font-extrabold leading-none">68 / 100</p>
                </div>
                <Badge variant="destructive">
                  High Risk
                </Badge>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {SAMPLE_FINDINGS.map((finding) => (
                <div
                  key={finding.clause}
                  className="flex flex-col justify-between gap-2 rounded-md border-2 border-border bg-background p-4 shadow-[3px_3px_0px_0px_var(--border)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-muted-foreground">
                      {finding.clause}
                    </span>
                    <Badge variant="outline" className={finding.badgeClass}>
                      {finding.severity}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium leading-relaxed">{finding.summary}</p>
                </div>
              ))}
            </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="pb-24">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">How it works</h2>
            <p className="mt-2 text-muted-foreground">
              From raw legal PDF to actionable risk report in under a minute.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {STEPS.map((item) => (
              <Card key={item.step} className="relative overflow-hidden">
                <CardHeader>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md border-2 border-border bg-secondary text-secondary-foreground shadow-[2px_2px_0px_0px_var(--border)]">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-muted-foreground">
                      STEP {item.step}
                    </span>
                  </div>
                  <CardTitle className="text-lg font-extrabold">{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="pb-24">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Built for fast, accurate contract review
            </h2>
            <p className="mt-2 text-muted-foreground">
              Every answer and risk finding is anchored directly to clauses in your document.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {FEATURES.map((feature) => (
              <Card key={feature.title}>
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md border-2 border-border bg-accent text-accent-foreground shadow-[2px_2px_0px_0px_var(--border)]">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-lg font-extrabold">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent />
              </Card>
            ))}
          </div>
        </section>

        {/* Audience Section */}
        <section className="pb-24">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-lg border-2 border-border bg-card shadow-[6px_6px_0px_0px_var(--border)]">
                <Image
                  src="/images/audience-founders.jpg"
                  alt="Founders and freelancers reviewing contracts with ClauseGuard"
                  width={900}
                  height={700}
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
            <div className="space-y-6 lg:col-span-7">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Built for people who sign fast
                </h2>
                <p className="mt-2 text-muted-foreground">
                  Whether you&apos;re closing a freelance retainer or signing an enterprise MSA, know
                  the risks before you put your signature on it.
                </p>
              </div>
              <div className="grid gap-4">
                {AUDIENCE.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-lg border-2 border-border bg-card p-4 shadow-[3px_3px_0px_0px_var(--border)]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border-2 border-border bg-primary text-primary-foreground shadow-[2px_2px_0px_0px_var(--border)]">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="pb-24">
          <Card className="bg-primary text-primary-foreground shadow-[6px_6px_0px_0px_var(--border)]">
            <CardContent className="flex flex-col items-center justify-between gap-6 p-8 text-center sm:flex-row sm:p-10 sm:text-left">
              <div className="space-y-1.5">
                <h2 className="text-2xl font-extrabold tracking-tight">
                  Ready to review contracts faster?
                </h2>
                <p className="font-medium text-primary-foreground/80">
                  Create a free account and analyze your first agreement in minutes.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Button size="lg" variant="outline" asChild>
                  <Link href="/register">
                    Create free account <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/docs">Read docs</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
