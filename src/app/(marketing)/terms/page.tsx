import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for the AI Contract Risk Analyzer.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20">
      <div className="rounded-lg border-2 border-border bg-card p-6 shadow-[6px_6px_0px_0px_var(--border)] sm:p-10">
        <h1 className="mb-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mb-8 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Effective date: December 30, 2026
        </p>

        <div className="space-y-7 text-sm leading-relaxed text-muted-foreground">
          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-foreground">1. Acceptance of Terms</h2>
            <p>
              By creating an account or using ClauseGuard, you agree to these Terms of
              Service and our Privacy Policy. If you are using the service on behalf of a company or
              organization, you represent that you have authority to bind that entity.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-foreground">2. Not Legal Advice</h2>
            <p>
              All AI-generated summaries, risk scores, redline suggestions, and chat answers are
              provided strictly for informational and productivity purposes. They do not constitute
              legal advice and do not create an attorney-client relationship. Always consult a
              qualified lawyer before signing or acting on any legal agreement.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-foreground">
              3. Plans, Billing &amp; Refunds
            </h2>
            <p>
              The Free plan allows up to 3 contract uploads per 30-day period. Upgrading to the Pro
              plan (₹199 for 30 days) is processed via Razorpay and grants unlimited contract
              uploads for 30 days from capture. Because AI compute and storage are provisioned
              immediately upon activation, Pro plan purchases are generally non-refundable once used,
              except where required by applicable law or in the event of verified duplicate charges.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-foreground">
              4. User Content &amp; Acceptable Use
            </h2>
            <p>
              You retain full ownership of all contracts you upload. You represent that you have the
              legal right to upload and analyze those documents, and you agree not to upload
              malicious files, abuse API rate limits, or attempt unauthorized access to other
              users&apos; data.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-extrabold text-foreground">
              5. Limitation of Liability &amp; Governing Law
            </h2>
            <p>
              The service is provided &ldquo;as is&rdquo; without warranties of any kind. To the
              maximum extent permitted by law, our total liability for any claim arising from your
              use of the service is limited to the amount you paid us in the preceding 30 days.
              These terms are governed by the laws of India.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
