import type { Metadata } from "next";
import { requireUser } from "@/lib/auth-guards";
import { getUserBillingSummary } from "@/services/billing.service";
import { BillingCard } from "@/components/settings/billing-card";

export const metadata: Metadata = { title: "Billing" };

export default async function SettingsBillingPage() {
  const user = await requireUser();
  const summary = await getUserBillingSummary(user.id);

  return (
    <BillingCard
      plan={summary.plan}
      planExpiresAt={summary.planExpiresAt ? summary.planExpiresAt.toISOString() : null}
      isPro={summary.isPro}
      monthlyUploads={summary.monthlyUploads}
      freeLimit={summary.freeLimit}
      razorpayConfigured={summary.razorpayConfigured}
      payments={summary.payments.map((p) => ({
        ...p,
        createdAt: p.createdAt.toISOString(),
      }))}
    />
  );
}
