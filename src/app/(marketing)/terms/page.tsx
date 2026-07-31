import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for the AI Contract Risk Analyzer.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24">
      <h1 className="mb-8 text-4xl font-bold tracking-tight">Terms of Service</h1>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          This is placeholder terms text for an MVP build. Replace it with your actual terms of
          service before launch.
        </p>
        <p>
          The AI-generated summaries and risk findings provided by this product are informational
          and do not constitute legal advice. Consult a qualified attorney before making decisions
          based on contract analysis produced by this tool.
        </p>
      </div>
    </div>
  );
}
