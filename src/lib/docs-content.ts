export interface DocPage {
  slug: string;
  title: string;
  description: string;
  body: string[];
}

// MVP: static in-repo content. A CMS-backed or MDX-based source can replace
// this without touching the page component.
export const DOCS: DocPage[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    description: "Upload your first contract and run an analysis.",
    body: [
      "Create an account and verify your email.",
      "From the dashboard, click Upload Contract and choose a PDF or DOCX file.",
      "Once processing finishes, open the contract to see the AI summary, risk report, and chat.",
    ],
  },
  {
    slug: "risk-detection",
    title: "How risk detection works",
    description: "What the analyzer looks for and how findings are graded.",
    body: [
      "The analyzer scans each clause for known risk patterns: unlimited liability, auto-renewal, hidden fees, missing termination rights, indemnification imbalances, and more.",
      "Each finding includes a severity, a plain-English explanation, and a suggested redline.",
      "Every finding is grounded in a verbatim quote from your contract — nothing is invented.",
    ],
  },
  {
    slug: "chat",
    title: "Chatting with a contract",
    description: "Ask questions and get cited answers.",
    body: [
      "Open a contract and use the chat panel to ask questions like \"can I terminate early?\" or \"what are the payment terms?\"",
      "Answers are generated using retrieval-augmented generation: only the most relevant clauses are sent to the model, and every answer cites its source.",
    ],
  },
];

export function getDocBySlug(slug: string): DocPage | undefined {
  return DOCS.find((d) => d.slug === slug);
}
