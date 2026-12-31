import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BrandIcon } from "@/components/layout/brand-icon";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:20px_20px] opacity-[0.07]"
      />
      <Link
        href="/"
        className="mb-8 flex items-center gap-2.5 rounded-md border-2 border-border bg-card px-4 py-2 text-sm font-extrabold text-foreground shadow-[3px_3px_0px_0px_var(--border)] transition-all hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0px_0px_var(--border)]"
      >
        <BrandIcon className="h-6 w-6" />
        <span>ClauseGuard</span>
      </Link>
      <div className="w-full max-w-md">{children}</div>
      <p className="mt-8 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5" />
        <span>Encrypted in transit &middot; Grounded AI contract analysis</span>
      </p>
    </div>
  );
}
