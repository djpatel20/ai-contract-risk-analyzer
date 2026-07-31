"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function OAuthButtons({ callbackUrl }: { callbackUrl?: string }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Button
        type="button"
        variant="outline"
        onClick={() => signIn("google", { callbackUrl: callbackUrl ?? "/dashboard" })}
      >
        Google
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={() => signIn("github", { callbackUrl: callbackUrl ?? "/dashboard" })}
      >
        GitHub
      </Button>
    </div>
  );
}
