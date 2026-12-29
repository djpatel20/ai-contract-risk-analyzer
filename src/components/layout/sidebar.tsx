"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileSearch, LayoutDashboard, FileText, Settings, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/contracts", label: "Contracts", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <Link href="/dashboard" className="flex items-center gap-2.5 px-1 py-1 font-extrabold tracking-tight">
        <span className="flex h-8 w-8 items-center justify-center rounded-md border-2 border-border bg-primary text-primary-foreground shadow-[2px_2px_0px_0px_var(--border)]">
          <FileSearch className="h-4 w-4" />
        </span>
        <span>Contract Risk</span>
      </Link>

      <nav className="flex flex-1 flex-col gap-2">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md border-2 px-3 py-2 text-sm font-bold transition-all",
                active
                  ? "border-border bg-primary text-primary-foreground shadow-[3px_3px_0px_0px_var(--border)]"
                  : "border-transparent text-muted-foreground hover:border-border hover:bg-card hover:text-foreground",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}

        {isAdmin && (
          <Link
            key="/admin"
            href="/admin"
            className={cn(
              "flex items-center gap-3 rounded-md border-2 px-3 py-2 text-sm font-bold transition-all",
              pathname.startsWith("/admin")
                ? "border-border bg-primary text-primary-foreground shadow-[3px_3px_0px_0px_var(--border)]"
                : "border-transparent text-muted-foreground hover:border-border hover:bg-card hover:text-foreground",
            )}
          >
            <ShieldCheck className="h-4 w-4" />
            Admin
          </Link>
        )}
      </nav>
    </div>
  );
}
