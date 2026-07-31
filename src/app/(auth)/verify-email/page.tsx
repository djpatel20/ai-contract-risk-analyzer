import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { verifyEmail } from "@/actions/auth/verify-email";

export const metadata: Metadata = { title: "Verify email" };

async function VerifyEmailResult({ token }: { token?: string }) {
  if (!token) {
    return (
      <CardDescription>
        This verification link is missing its token. Try registering again to get a new one.
      </CardDescription>
    );
  }

  const result = await verifyEmail(token);
  const message = result.status !== "idle" ? result.message : undefined;

  return (
    <>
      <CardDescription>{message}</CardDescription>
      {result.status === "success" && (
        <CardContent className="px-0 pt-4">
          <Button asChild className="w-full">
            <Link href="/login">Log in</Link>
          </Button>
        </CardContent>
      )}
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
    <Card>
      <CardHeader>
        <CardTitle>Verify email</CardTitle>
        <Suspense fallback={<Skeleton className="h-4 w-48" />}>
          <VerifyEmailResult token={token} />
        </Suspense>
      </CardHeader>
    </Card>
  );
}
