import { useEffect, useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import * as api from "../api/client.js";
import { TIME_OPTIONS } from "../lib/timeOptions.js";

export function DefaultNotifyTimeCard() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["defaultNotifyTime"], queryFn: api.getDefaultNotifyTime });
  const [time, setTime] = useState("07:00");
  const selectId = useId();

  useEffect(() => {
    if (query.data) setTime(query.data.time);
  }, [query.data]);

  const mutation = useMutation({
    mutationFn: (value: string) => api.updateDefaultNotifyTime(value),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["defaultNotifyTime"] }),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>アイテム追加時の通知時刻の初期値</CardTitle>
        <CardDescription>
          新しくアイテムを追加するときに、通知時刻の初期値として使われます。アイテムごとに個別に変更することもできます。
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-end gap-2">
        <div className="grid gap-1.5">
          <Label htmlFor={selectId}>通知時刻</Label>
          <NativeSelect id={selectId} value={time} onChange={(e) => setTime(e.target.value)}>
            {TIME_OPTIONS.map((option) => (
              <NativeSelectOption key={option} value={option}>
                {option}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <Button onClick={() => mutation.mutate(time)} disabled={mutation.isPending}>
          保存
        </Button>
        {mutation.isSuccess && <span className="text-green-600">保存しました</span>}
      </CardContent>
    </Card>
  );
}
