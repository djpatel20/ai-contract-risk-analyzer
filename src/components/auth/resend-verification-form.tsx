"use client";

import { useActionState } from "react";
import { MailCheck, RefreshCw } from "lucide-react";

import { resendVerification } from "@/actions/auth/resend-verification";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FieldError } from "@/components/auth/field-error";
import type { ActionState } from "@/types/actions";

const initialState: ActionState = { status: "idle" };

interface ResendVerificationFormProps {
  defaultEmail?: string;
  compact?: boolean;
}

export function ResendVerificationForm({
  defaultEmail = "",
  compact = false,
}: ResendVerificationFormProps) {
  const [state, formAction, pending] = useActionState(resendVerification, initialState);

  if (state.status === "success") {
    return (
      <Alert className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
        <MailCheck className="h-4 w-4" />
        <AlertDescription>{state.message}</AlertDescription>
      </Alert>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      {!compact && (
        <div className="space-y-1.5 text-left">
          <Label htmlFor="resend-email">Email address</Label>
          <Input
            id="resend-email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={defaultEmail}
            placeholder="you@company.com"
            required
          />
          <FieldError messages={state.status === "error" ? state.fieldErrors?.email : undefined} />
        </div>
      )}
      {compact && <input type="hidden" name="email" value={defaultEmail} />}
      {state.status === "error" && !state.fieldErrors && (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      <Button
        type="submit"
        variant={compact ? "outline" : "default"}
        size={compact ? "sm" : "default"}
        className="w-full"
        disabled={pending}
      >
        <RefreshCw className={`mr-2 h-3.5 w-3.5 ${pending ? "animate-spin" : ""}`} />
        {pending ? "Sending verification email..." : "Resend verification email"}
      </Button>
    </form>
  );
}
