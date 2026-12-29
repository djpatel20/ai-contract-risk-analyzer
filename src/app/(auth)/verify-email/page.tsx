import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { verifyEmail } from "@/actions/auth/verify-email";
import { ResendVerificationForm } from "@/components/auth/resend-verification-form";

export const metadata: Metadata = { title: "Verify email" };

async function VerifyEmailResult({ token }: { token?: string }) {
  if (!token) {
    return (
      <>
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl">Missing verification token</CardTitle>
          <CardDescription>
            This verification link is incomplete. Request a new verification email below.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ResendVerificationForm />
          <Button asChild variant="ghost" className="w-full">
            <Link href="/login">Back to log in</Link>
          </Button>
        </CardContent>
      </>
    );
  }

  const result = await verifyEmail(token);
  const message = result.status !== "idle" ? result.message : undefined;
  const success = result.status === "success";

  return (
    <>
      <CardHeader className="items-center text-center">
        <div
          className={`mb-2 flex h-12 w-12 items-center justify-center rounded-full ${
            success
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          {success ? <CheckCircle2 className="h-6 w-6" /> : <AlertCircle className="h-6 w-6" />}
        </div>
        <CardTitle className="text-xl">{success ? "Email verified" : "Verification failed"}</CardTitle>
        <CardDescription>{message}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {success ? (
          <Button asChild className="w-full">
            <Link href="/login">
              Continue to log in
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        ) : (
          <>
            <ResendVerificationForm />
            <Button asChild variant="ghost" className="w-full">
              <Link href="/login">Back to log in</Link>
            </Button>
          </>
        )}
      </CardContent>
    </>
  );
}

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <Card className="shadow-sm">
      <Suspense
        fallback={
          <CardHeader className="items-center text-center">
            <Skeleton className="mb-2 h-12 w-12 rounded-full" />
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
        }
      >
        <VerifyEmailResult token={token} />
      </Suspense>
    </Card>
  );
}
