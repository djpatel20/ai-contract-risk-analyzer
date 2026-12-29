import type { Metadata } from "next";
import { requireUser } from "@/lib/auth-guards";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DeleteAccountCard } from "@/components/settings/delete-account-card";

export const metadata: Metadata = { title: "Account" };

export default async function SettingsAccountPage() {
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Account details</CardTitle>
          <CardDescription>{user.email}</CardDescription>
        </CardHeader>
        <CardContent>
          <Badge variant="secondary">{user.role}</Badge>
        </CardContent>
      </Card>

      <DeleteAccountCard />
    </div>
  );
}
