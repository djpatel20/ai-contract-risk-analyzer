import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How the AI Contract Risk Analyzer collects, processes, and protects your data.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20">
      <div className="rounded-lg border-2 border-border bg-card p-6 shadow-[6px_6px_0px_0px_var(--border)] sm:p-10">
        <h1 className="mb-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Privacy Policy</h1>
        <p className="mb-8 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Effective date: December 30, 2026
        </p>

        <div className="space-y-7 text-sm leading-relaxed text-muted-foreground">
          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-foreground">1. Information We Collect</h2>
            <p>
              We collect account details you provide (name, email address, profile photo, and
              authentication credentials or OAuth profile), the contracts (PDF and DOCX files) you
              upload, your chat prompts and search queries, and payment metadata (Razorpay order ID,
              payment ID, and plan status — we never store your card, UPI, or bank credentials).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-foreground">2. How We Use Your Data</h2>
            <p>
              Uploaded contracts are stored in private object storage and parsed into indexed text
              chunks solely to generate executive summaries, risk findings, semantic search results,
              and grounded Q&amp;A. We never sell your personal data or contract contents, and we do
              not use your private contracts to train public models.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-foreground">3. Third-Party Processors</h2>
            <p>
              To operate the platform, contract excerpts and prompts are processed via Google Gemini
              API, transactional emails are delivered via Resend, files are stored in Vercel Blob,
              database records are hosted on Neon PostgreSQL, and payments are processed by Razorpay.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-foreground">4. Retention &amp; Deletion</h2>
            <p>
              You can permanently delete any contract (including its stored file, vector chunks,
              summaries, risk findings, and chat history) at any time from the Contracts page. You
              can also permanently delete your entire account and all associated records from Settings
              &rarr; Account.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-foreground">5. Security</h2>
            <p>
              We enforce HTTPS/TLS encryption in transit, bcrypt password hashing, SHA-256 hashed
              verification/reset tokens, HMAC-SHA256 payment and webhook verification, rate
              limiting, and strict per-user authorization checks on every API route.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
