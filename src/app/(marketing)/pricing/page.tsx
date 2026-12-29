import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Simple, transparent pricing for the AI Contract Risk Analyzer.",
};

const PLANS = [
  {
    name: "Free",
    price: "₹0",
    description: "Try it out with up to 3 contracts every 30 days.",
    features: [
      "3 contracts / 30 days",
      "AI summary & risk report",
      "Semantic clause search",
      "Grounded contract chat",
    ],
    href: "/register",
    cta: "Get started free",
  },
  {
    name: "Pro",
    price: "₹999",
    period: "/ 30 days",
    description: "For professionals and teams reviewing contracts regularly.",
    features: [
      "Unlimited contracts",
      "AI summary & risk report",
      "Grounded contract chat",
      "Semantic clause search",
      "UPI, Cards & Netbanking via Razorpay",
    ],
    href: "/login?callbackUrl=/settings/billing",
    cta: "Upgrade to Pro",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "Custom limits, SSO, and dedicated support for larger teams.",
    features: ["Everything in Pro", "SSO / SAML", "Audit logs", "Dedicated support"],
    href: "/register",
    cta: "Get started",
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-24">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Simple, transparent pricing</h1>
        <p className="mt-3 text-muted-foreground">Start free. Upgrade anytime with Razorpay.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        {PLANS.map((plan) => (
          <Card
            key={plan.name}
            className={
              plan.highlighted
                ? "bg-primary/20 shadow-[6px_6px_0px_0px_var(--border)]"
                : undefined
            }
          >
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <p className="pt-2 text-3xl font-bold">
                {plan.price}
                {plan.period && (
                  <span className="text-sm font-normal text-muted-foreground"> {plan.period}</span>
                )}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="w-full" variant={plan.highlighted ? "default" : "outline"} asChild>
                <Link href={plan.href}>{plan.cta}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
