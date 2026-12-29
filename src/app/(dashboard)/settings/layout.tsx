import Link from "next/link";

const TABS = [
  { href: "/settings", label: "Profile" },
  { href: "/settings/password", label: "Password" },
  { href: "/settings/billing", label: "Billing" },
  { href: "/settings/account", label: "Account" },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight">Settings</h1>
      <nav className="mb-6 flex flex-wrap gap-2 border-b-2 border-border pb-4 text-sm">
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className="rounded-md border-2 border-border bg-card px-3 py-1.5 font-bold shadow-[2px_2px_0px_0px_var(--border)] transition-all hover:bg-primary hover:text-primary-foreground"
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
