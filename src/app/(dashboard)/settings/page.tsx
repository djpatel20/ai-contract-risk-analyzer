import type { Metadata } from "next";
import { requireUser } from "@/lib/auth-guards";
import { ProfileForm } from "@/components/settings/profile-form";

export const metadata: Metadata = { title: "Profile" };

export default async function SettingsProfilePage() {
  const user = await requireUser();

  return (
    <ProfileForm defaultValues={{ name: user.name ?? "", image: user.image ?? null }} />
  );
}
