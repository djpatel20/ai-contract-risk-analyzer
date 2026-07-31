import Link from "next/link";
import type { Metadata } from "next";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <Link href="/admin/users">
      <Card className="max-w-sm transition-colors hover:bg-accent">
        <CardHeader>
          <CardTitle>Users</CardTitle>
          <CardDescription>View all registered users.</CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}
