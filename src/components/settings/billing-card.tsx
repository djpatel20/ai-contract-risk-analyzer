"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface PaymentItem {
  id: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  amountPaise: number;
  currency: string;
  plan: "FREE" | "PRO";
  status: "CREATED" | "CAPTURED" | "FAILED";
  createdAt: string;
}

interface BillingCardProps {
  plan: "FREE" | "PRO";
  planExpiresAt: string | null;
  isPro: boolean;
  monthlyUploads: number;
  freeLimit: number;
  payments: PaymentItem[];
  razorpayConfigured: boolean;
}

interface RazorpayCheckoutResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window !== "undefined" && window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function BillingCard({
  isPro,
  planExpiresAt,
  monthlyUploads,
  freeLimit,
  payments,
  razorpayConfigured,
}: BillingCardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const usagePct = isPro ? 100 : Math.min(100, Math.round((monthlyUploads / freeLimit) * 100));

  async function handleUpgrade() {
    setLoading(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        toast.error("Failed to load Razorpay Checkout. Check your internet connection.");
        return;
      }

      const res = await fetch("/api/billing/checkout", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Unable to start checkout.");
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amountPaise,
        currency: data.currency,
        name: "Contract Risk Analyzer",
        description: "Pro Plan (30 days · Unlimited contracts)",
        order_id: data.orderId,
        prefill: {
          name: data.userName,
          email: data.userEmail,
        },
        theme: { color: "#18181b" },
        handler: async (response: RazorpayCheckoutResponse) => {
          const verifyRes = await fetch("/api/billing/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            toast.error(verifyData.error ?? "Payment verification failed.");
            return;
          }
          toast.success("Upgraded to Pro! Unlimited contract analysis is now active.");
          router.refresh();
        },
      });

      rzp.open();
    } catch {
      toast.error("Something went wrong starting payment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CardTitle>Current Plan</CardTitle>
              <Badge variant={isPro ? "default" : "secondary"}>{isPro ? "PRO" : "FREE"}</Badge>
            </div>
            <CardDescription>
              {isPro && planExpiresAt
                ? `Active until ${new Date(planExpiresAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}`
                : `Free tier includes up to ${freeLimit} contracts every 30 days.`}
            </CardDescription>
          </div>
          {!isPro && (
            <Button onClick={handleUpgrade} disabled={loading || !razorpayConfigured}>
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Upgrade to Pro · ₹999
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Contracts uploaded (last 30 days)</span>
              <span className="font-medium">
                {isPro ? `${monthlyUploads} (Unlimited)` : `${monthlyUploads} / ${freeLimit}`}
              </span>
            </div>
            <Progress value={usagePct} />
          </div>

          {!razorpayConfigured && !isPro && (
            <p className="text-xs text-muted-foreground">
              Payments are not configured yet. Add{" "}
              <code className="rounded bg-muted px-1 py-0.5">RAZORPAY_KEY_ID</code> and{" "}
              <code className="rounded bg-muted px-1 py-0.5">RAZORPAY_KEY_SECRET</code> to{" "}
              <code className="rounded bg-muted px-1 py-0.5">.env</code> to enable checkout.
            </p>
          )}

          {isPro && (
            <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>You have unlimited contract uploads, AI risk analysis, and RAG chat.</span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CreditCard className="h-4 w-4" />
            Payment History
          </CardTitle>
          <CardDescription>Recent Razorpay transactions on your account.</CardDescription>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No payments yet.</p>
          ) : (
            <div className="divide-y">
              {payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-3 text-sm">
                  <div className="space-y-0.5">
                    <p className="font-medium">Pro Plan (30 days)</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {p.razorpayPaymentId ?? p.razorpayOrderId}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium">₹{(p.amountPaise / 100).toLocaleString("en-IN")}</span>
                    <Badge
                      variant={
                        p.status === "CAPTURED"
                          ? "default"
                          : p.status === "FAILED"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {p.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
