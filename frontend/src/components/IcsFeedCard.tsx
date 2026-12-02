import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import * as api from "../api/client.js";

export function IcsFeedCard() {
  const queryClient = useQueryClient();
  const tokenQuery = useQuery({ queryKey: ["icsFeedToken"], queryFn: api.getIcsFeedToken });

  const regenerateMutation = useMutation({
    mutationFn: api.regenerateIcsFeedToken,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["icsFeedToken"] });
    },
  });

  if (tokenQuery.isLoading) return <p className="text-muted-foreground">読み込み中...</p>;
  if (tokenQuery.isError) return <p className="text-destructive">読み込みに失敗しました: {String(tokenQuery.error)}</p>;

  const token = tokenQuery.data?.token ?? "";
  const httpsUrl = `${window.location.origin}/feed/${token}.ics`;
  const webcalUrl = httpsUrl.replace(/^https?:\/\//, "webcal://");

  return (
    <Card>
      <CardHeader>
        <CardTitle>カレンダー連携(ICS購読)</CardTitle>
        <CardDescription>
          以下のURLをGoogleカレンダー/Appleカレンダーの「URLで外部カレンダーを購読」機能に登録すると、
          お手入れ予定が自動的に反映されます。
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <label className="grid gap-1.5 font-medium">
          購読URL
          <Input type="text" readOnly value={httpsUrl} onFocus={(e) => e.target.select()} className="font-normal" />
        </label>
        <p className="break-all text-xs text-muted-foreground">webcal版: {webcalUrl}</p>
        <div>
          <Button
            variant="outline"
            onClick={() => {
              if (confirm("購読URLを再発行しますか?既存のカレンダー購読は無効になります。")) {
                regenerateMutation.mutate();
              }
            }}
            disabled={regenerateMutation.isPending}
          >
            URLを再発行
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
