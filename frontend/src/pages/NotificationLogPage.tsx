import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import * as api from "../api/client.js";
import { CHANNEL_LABELS } from "../components/NotificationChannelCard.js";

export function NotificationLogPage() {
  const logQuery = useQuery({ queryKey: ["notificationLog"], queryFn: () => api.listNotificationLog() });

  if (logQuery.isLoading) return <p className="text-muted-foreground">読み込み中...</p>;
  if (logQuery.isError) return <p className="text-destructive">読み込みに失敗しました: {String(logQuery.error)}</p>;

  const entries = logQuery.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">通知履歴</h2>

      {entries.length === 0 && <p className="text-sm text-muted-foreground">まだ通知履歴がありません。</p>}

      <div className="flex flex-col gap-2">
        {entries.map((entry) => (
          <Card key={entry.id} size="sm">
            <CardContent className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">{entry.itemName ?? "(削除済みアイテム)"}</span>
                {entry.status === "success" ? (
                  <Badge className="bg-green-600 text-white">成功</Badge>
                ) : (
                  <Badge variant="destructive">失敗</Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {CHANNEL_LABELS[entry.channel]} / {entry.recipientLabel ?? entry.recipientIdentifier} / {entry.sentAt}
              </p>
              {entry.errorMessage && <p className="text-xs text-destructive">{entry.errorMessage}</p>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
