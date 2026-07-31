import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/settings/change-password-form";

export const metadata: Metadata = { title: "Change password" };

export default function SettingsPasswordPage() {
  return <ChangePasswordForm />;
}
