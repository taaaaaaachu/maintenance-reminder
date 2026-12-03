import { useQuery } from "@tanstack/react-query";
import * as api from "../api/client.js";
import { NotificationChannelCard } from "../components/NotificationChannelCard.js";
import { IcsFeedCard } from "../components/IcsFeedCard.js";
import { DefaultNotifyTimeCard } from "../components/DefaultNotifyTimeCard.js";
import { AgentConnectionsCard } from "../components/AgentConnectionsCard.js";

export function SettingsPage() {
  const settingsQuery = useQuery({ queryKey: ["notificationSettings"], queryFn: api.listNotificationSettings });

  if (settingsQuery.isLoading) return <p className="text-muted-foreground">読み込み中...</p>;
  if (settingsQuery.isError) return <p className="text-destructive">読み込みに失敗しました: {String(settingsQuery.error)}</p>;

  const settings = settingsQuery.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">通知設定</h2>

      <DefaultNotifyTimeCard />

      <div className="flex flex-col gap-4">
        {settings.map((setting) => (
          <NotificationChannelCard key={setting.channel} setting={setting} />
        ))}
      </div>

      <IcsFeedCard />

      <AgentConnectionsCard />
    </div>
  );
}
