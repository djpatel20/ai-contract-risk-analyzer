import { getRecentActivity } from "@/services/dashboard.service";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export async function RecentActivityWidget({ userId }: { userId: string }) {
  const activity = await getRecentActivity(userId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent activity</CardTitle>
      </CardHeader>
      <CardContent>
        {activity.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity yet.</p>
        ) : (
          <ul className="space-y-3">
            {activity.map((item) => (
              <li key={item.id} className="flex items-center justify-between text-sm">
                <div>
                  <p>{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.detail}</p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {item.timestamp.toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
