import { useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { NotificationChannel, NotificationSetting } from "@maintenance-reminder/shared";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as api from "../api/client.js";
import { LineInviteSection } from "./LineInviteSection.js";

export const CHANNEL_LABELS: Record<NotificationChannel, string> = {
  line: "LINE",
  email: "メール",
  pushover: "Pushover",
};

const RECIPIENT_FIELD_LABEL: Record<NotificationChannel, string> = {
  line: "LINE User ID",
  email: "メールアドレス",
  pushover: "Pushover User Key",
};

interface NotificationChannelCardProps {
  setting: NotificationSetting;
}

export function NotificationChannelCard({ setting }: NotificationChannelCardProps) {
  const queryClient = useQueryClient();
  const id = useId();
  const [newIdentifier, setNewIdentifier] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [testResults, setTestResults] = useState<Record<string, { ok: boolean; message: string }>>({});

  const recipientsQuery = useQuery({
    queryKey: ["notificationRecipients", setting.channel],
    queryFn: () => api.listNotificationRecipients(setting.channel),
  });

  const toggleEnabledMutation = useMutation({
    mutationFn: (isEnabled: boolean) => api.updateNotificationSetting(setting.channel, { isEnabled }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notificationSettings"] }),
  });

  const addRecipientMutation = useMutation({
    mutationFn: () =>
      api.addNotificationRecipient(setting.channel, { identifier: newIdentifier, label: newLabel || null }),
    onSuccess: () => {
      setNewIdentifier("");
      setNewLabel("");
      queryClient.invalidateQueries({ queryKey: ["notificationRecipients", setting.channel] });
    },
  });

  const removeRecipientMutation = useMutation({
    mutationFn: (recipientId: string) => api.removeNotificationRecipient(setting.channel, recipientId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notificationRecipients", setting.channel] }),
  });

  const testRecipientMutation = useMutation({
    mutationFn: (recipientId: string) => api.testNotificationRecipient(setting.channel, recipientId),
    onSuccess: (_data, recipientId) =>
      setTestResults((prev) => ({ ...prev, [recipientId]: { ok: true, message: "送信しました" } })),
    onError: (error, recipientId) =>
      setTestResults((prev) => ({ ...prev, [recipientId]: { ok: false, message: String(error) } })),
  });

  const recipients = recipientsQuery.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{CHANNEL_LABELS[setting.channel]}</CardTitle>
        <CardAction className="flex items-center gap-2">
          <Checkbox
            id={`${id}-enabled`}
            checked={setting.isEnabled}
            onCheckedChange={(checked) => toggleEnabledMutation.mutate(checked === true)}
          />
          <Label htmlFor={`${id}-enabled`}>有効化</Label>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {setting.channel === "line" ? (
          <LineInviteSection />
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addRecipientMutation.mutate();
            }}
            className="flex flex-wrap items-end gap-2"
          >
            <div className="grid min-w-40 flex-1 gap-1.5">
              <Label htmlFor={`${id}-identifier`}>{RECIPIENT_FIELD_LABEL[setting.channel]}</Label>
              <Input
                id={`${id}-identifier`}
                type={setting.channel === "email" ? "email" : "text"}
                required
                value={newIdentifier}
                onChange={(e) => setNewIdentifier(e.target.value)}
              />
            </div>
            <div className="grid min-w-32 flex-1 gap-1.5">
              <Label htmlFor={`${id}-label`}>表示名(任意)</Label>
              <Input id={`${id}-label`} type="text" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} />
            </div>
            <Button type="submit" disabled={addRecipientMutation.isPending}>
              追加
            </Button>
          </form>
        )}

        {recipients.length === 0 ? (
          <p className="text-muted-foreground">まだ宛先が登録されていません。</p>
        ) : (
          <ul className="flex flex-col divide-y">
            {recipients.map((recipient) => {
              const testResult = testResults[recipient.id];
              return (
                <li key={recipient.id} className="flex flex-wrap items-center gap-2 py-2">
                  <span className="font-medium">{recipient.label || recipient.identifier}</span>
                  {recipient.label && <span className="text-xs text-muted-foreground">{recipient.identifier}</span>}
                  <Button
                    variant="outline"
                    size="sm"
                    className="ml-auto"
                    onClick={() => testRecipientMutation.mutate(recipient.id)}
                    disabled={testRecipientMutation.isPending}
                  >
                    テスト送信
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      if (confirm(`「${recipient.label || recipient.identifier}」を削除しますか?`)) {
                        removeRecipientMutation.mutate(recipient.id);
                      }
                    }}
                  >
                    削除
                  </Button>
                  {testResult && (
                    <span className={`w-full text-xs ${testResult.ok ? "text-green-600" : "text-destructive"}`}>
                      {testResult.message}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
