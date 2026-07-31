import Link from "next/link";
import { getRecentContracts } from "@/services/dashboard.service";
import { StatusBadge } from "@/components/contracts/status-badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export async function RecentContractsWidget({ userId }: { userId: string }) {
  const contracts = await getRecentContracts(userId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent contracts</CardTitle>
      </CardHeader>
      <CardContent>
        {contracts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No contracts uploaded yet.</p>
        ) : (
          <ul className="divide-y">
            {contracts.map((contract) => (
              <li key={contract.id} className="flex items-center justify-between py-2">
                <Link href={`/contracts/${contract.id}`} className="text-sm hover:underline">
                  {contract.title}
                </Link>
                <StatusBadge status={contract.status} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
