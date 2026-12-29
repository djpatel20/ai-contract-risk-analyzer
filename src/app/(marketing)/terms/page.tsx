import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for the AI Contract Risk Analyzer.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24">
      <h1 className="mb-3 text-4xl font-bold tracking-tight">Terms of Service</h1>
      <p className="mb-10 text-sm text-muted-foreground">Effective date: December 28, 2026</p>

      <div className="space-y-8 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">1. Acceptance of Terms</h2>
          <p>
            By creating an account or using AI Contract Risk Analyzer, you agree to be bound by
            these Terms of Service and our Privacy Policy.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">2. Not Legal Advice</h2>
          <p>
            The AI-generated summaries, risk findings, redline suggestions, and chat responses
            provided by this service are for informational purposes only and do not constitute legal
            advice or create an attorney-client relationship. Always consult a qualified attorney
            before relying on automated analysis for legal or commercial decisions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">3. Your Content &amp; Responsibilities</h2>
          <p>
            You retain full ownership of all contracts you upload. You represent that you have the
            necessary rights and authority to upload and process those documents, and you agree not
            to upload unlawful content or attempt to bypass rate limits or security controls.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">4. Service Availability &amp; Liability</h2>
          <p>
            The service is provided &ldquo;as is&rdquo; without warranties of any kind. To the
            maximum extent permitted by law, we are not liable for any indirect, incidental, or
            consequential damages arising from your use of the service or reliance on AI outputs.
          </p>
        </section>
      </div>
    </div>
  );
}
