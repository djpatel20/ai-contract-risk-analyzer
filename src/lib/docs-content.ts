export interface DocPage {
  slug: string;
  title: string;
  description: string;
  body: string[];
}

export const DOCS: DocPage[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    description: "Create your account, upload a contract, and run your first risk audit.",
    body: [
      "Sign up with email and password (or Google/GitHub OAuth) and verify your email address from your inbox.",
      "Open Dashboard -> Upload Contract and drop a PDF or DOCX file (up to 25MB). Scanned image-only PDFs without selectable text are flagged automatically.",
      "Once extraction and pgvector indexing complete, open the contract to view the Executive Summary, Risk Report, Semantic Search, and Grounded AI Chat.",
    ],
  },
  {
    slug: "risk-detection",
    title: "How risk detection & anti-hallucination work",
    description: "How clauses are scored and why every finding is backed by a verbatim quote.",
    body: [
      "The analyzer runs a map-reduce pipeline over legal clause chunks, reviewing from the customer/counterparty perspective for unlimited liability, auto-renewal traps, hidden fees, one-sided IP assignment, indemnity imbalances, and missing termination rights.",
      "Every finding includes a severity level (INFO, LOW, MEDIUM, HIGH, CRITICAL), plain-English rationale, and a concrete redline recommendation.",
      "Anti-hallucination guard: before any finding is saved, our backend deterministically checks that its quotedText appears verbatim in your extracted contract text. Unverified or paraphrased findings are dropped automatically.",
    ],
  },
  {
    slug: "chat",
    title: "Chatting with a contract",
    description: "Ask plain-English questions and get answers cited to exact clauses.",
    body: [
      "Open the Chat tab on any ready contract to ask questions like \"Can I terminate early?\", \"What are the late payment penalties?\", or \"Who owns the IP?\".",
      "Your question is embedded and matched against your contract's indexed clauses using pgvector cosine similarity.",
      "The model is instructed to answer using only the retrieved excerpts and cite [S1], [S2] source IDs. If the contract does not state an answer, it tells you explicitly instead of guessing.",
    ],
  },
  {
    slug: "billing-and-plans",
    title: "Plans, limits & Razorpay billing",
    description: "How the Free tier and ₹199 Pro plan work.",
    body: [
      "Free accounts include up to 3 contract uploads per rolling 30-day window, with full access to AI summaries, risk reports, semantic search, and grounded chat.",
      "Upgrading to Pro (₹199 for 30 days) unlocks unlimited contract uploads via Razorpay (UPI, Cards, Netbanking, and Wallets).",
      "All Razorpay payments are verified using HMAC-SHA256 signatures and idempotent webhooks before your plan is upgraded.",
    ],
  },
];

export function getDocBySlug(slug: string): DocPage | undefined {
  return DOCS.find((d) => d.slug === slug);
}
