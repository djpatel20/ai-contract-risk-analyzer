import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How the AI Contract Risk Analyzer collects, processes, and protects your data.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24">
      <h1 className="mb-3 text-4xl font-bold tracking-tight">Privacy Policy</h1>
      <p className="mb-10 text-sm text-muted-foreground">Effective date: December 28, 2026</p>

      <div className="space-y-8 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">1. Information We Collect</h2>
          <p>
            We collect account information you provide (name, email address, and authentication
            credentials or OAuth profile details), as well as the contracts (PDF and DOCX files),
            chat prompts, and search queries you upload or submit to the service.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">2. How We Use Your Data</h2>
          <p>
            Uploaded contracts are stored in private object storage and parsed into indexed text
            chunks solely to provide executive summaries, risk findings, semantic search, and
            contract Q&amp;A. We do not sell your personal data or contract contents to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">3. Third-Party Processors</h2>
          <p>
            To deliver the service, contract text and prompts are processed by our AI model
            provider (Google Gemini API), transactional emails are sent via Resend, and files are
            stored in Vercel Blob storage. Each processor is bound by data protection obligations.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">4. Retention &amp; Deletion</h2>
          <p>
            You may delete any contract and its associated embeddings, summaries, risk findings, and
            chat history at any time from your dashboard. You may also permanently delete your entire
            account and all associated data from Settings &rarr; Account.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">5. Security</h2>
          <p>
            We enforce encrypted transport (HTTPS/TLS), hashed passwords and verification tokens,
            per-user authorization checks on every contract resource, and private storage access.
          </p>
        </section>
      </div>
    </div>
  );
}
