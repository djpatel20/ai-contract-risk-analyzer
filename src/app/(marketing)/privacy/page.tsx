import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How the AI Contract Risk Analyzer handles your data.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24">
      <h1 className="mb-8 text-4xl font-bold tracking-tight">Privacy Policy</h1>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          This is placeholder policy text for an MVP build. Replace it with your actual privacy
          policy before launch.
        </p>
        <p>
          Uploaded contracts are stored to provide the analysis, chat, and search features of this
          product. Extracted text is processed by our AI providers solely to generate summaries,
          risk findings, and chat responses on your behalf. We do not sell contract content to
          third parties.
        </p>
        <p>You can delete a contract and its associated data at any time from your dashboard.</p>
      </div>
    </div>
  );
}
