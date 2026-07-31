"use client";

import { useActionState } from "react";
import { updateProfile } from "@/actions/auth/update-profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FieldError } from "@/components/auth/field-error";
import type { ActionState } from "@/types/actions";

const initialState: ActionState = { status: "idle" };

interface ProfileFormProps {
  defaultValues: { name: string; image: string | null };
}

export function ProfileForm({ defaultValues }: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(updateProfile, initialState);

  return (
    <div className="space-y-4">
      {state.status === "success" && (
        <Alert>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      {state.status === "error" && !state.fieldErrors && (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" defaultValue={defaultValues.name} required />
          <FieldError messages={state.status === "error" ? state.fieldErrors?.name : undefined} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="image">Avatar URL</Label>
          <Input id="image" name="image" defaultValue={defaultValues.image ?? ""} placeholder="https://..." />
          <FieldError messages={state.status === "error" ? state.fieldErrors?.image : undefined} />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </form>
    </div>
  );
}
