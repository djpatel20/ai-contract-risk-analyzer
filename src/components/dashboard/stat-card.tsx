import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  accentClass = "bg-primary",
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  hint?: string;
  accentClass?: string;
}) {
  return (
    <Card className="overflow-hidden py-0">
      <div className={cn("h-2 w-full border-b-2 border-border", accentClass)} />
      <CardContent className="flex items-center gap-4 py-5">
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-md border-2 border-border text-[#111111] shadow-[2px_2px_0px_0px_var(--border)]",
            accentClass,
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-2xl font-extrabold tracking-tight">{value}</p>
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
          {hint && <p className="text-xs font-medium text-muted-foreground">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
