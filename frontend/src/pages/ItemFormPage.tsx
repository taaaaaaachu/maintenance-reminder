import { useId, useState, type FormEvent } from "react";
import type { CreateItemInput, Item, UpdateItemInput } from "@maintenance-reminder/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { TIME_OPTIONS } from "../lib/timeOptions.js";

interface ItemFormPageProps {
  initialItem?: Item;
  categories?: string[];
  defaultNotifyTime?: string;
  onSubmit: (input: CreateItemInput | UpdateItemInput) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function ItemFormPage({
  initialItem,
  categories = [],
  defaultNotifyTime = "07:00",
  onSubmit,
  onCancel,
  isSubmitting,
}: ItemFormPageProps) {
  const id = useId();
  const [name, setName] = useState(initialItem?.name ?? "");
  const [category, setCategory] = useState(initialItem?.category ?? "");
  const [intervalDays, setIntervalDays] = useState(initialItem?.intervalDays ?? 30);
  const [notifyDaysBefore, setNotifyDaysBefore] = useState(initialItem?.notifyDaysBefore ?? 0);
  const [notifyTime, setNotifyTime] = useState(initialItem?.notifyTime ?? defaultNotifyTime);
  const [memo, setMemo] = useState(initialItem?.memo ?? "");
  const [lastDoneAt, setLastDoneAt] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (initialItem) {
      onSubmit({
        name,
        category: category || null,
        intervalDays,
        notifyDaysBefore,
        notifyTime,
        memo: memo || null,
      });
    } else {
      onSubmit({
        name,
        category: category || null,
        intervalDays,
        notifyDaysBefore,
        notifyTime,
        memo: memo || null,
        lastDoneAt: lastDoneAt || undefined,
      });
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <CardHeader>
          <CardTitle>{initialItem ? "アイテムを編集" : "アイテムを追加"}</CardTitle>
        </CardHeader>

        <CardContent className="flex flex-col gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-name`}>名前</Label>
            <Input
              id={`${id}-name`}
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例: ロボット掃除機のダストボックス清掃"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-category`}>カテゴリ(任意)</Label>
            <Input
              id={`${id}-category`}
              type="text"
              list="category-options"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="例: 掃除機"
            />
            <datalist id="category-options">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-interval`}>お手入れ間隔(日数)</Label>
            <Input
              id={`${id}-interval`}
              type="number"
              required
              min={1}
              value={intervalDays}
              onChange={(e) => setIntervalDays(Number(e.target.value))}
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-before`}>何日前から通知するか</Label>
            <Input
              id={`${id}-before`}
              type="number"
              required
              min={0}
              value={notifyDaysBefore}
              onChange={(e) => setNotifyDaysBefore(Number(e.target.value))}
            />
            <small className="text-xs text-muted-foreground">0なら予定日当日から通知します</small>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-time`}>通知時刻</Label>
            <NativeSelect id={`${id}-time`} value={notifyTime} onChange={(e) => setNotifyTime(e.target.value)}>
              {TIME_OPTIONS.map((time) => (
                <NativeSelectOption key={time} value={time}>
                  {time}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-memo`}>メモ(任意)</Label>
            <Textarea id={`${id}-memo`} value={memo} onChange={(e) => setMemo(e.target.value)} rows={2} />
          </div>

          {!initialItem && (
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-last-done`}>前回お手入れ日(任意、未入力なら作成日)</Label>
              <Input
                id={`${id}-last-done`}
                type="date"
                value={lastDoneAt}
                onChange={(e) => setLastDoneAt(e.target.value)}
                className="appearance-none [&::-webkit-date-and-time-value]:text-left"
              />
            </div>
          )}
        </CardContent>

        <CardFooter className="gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {initialItem ? "更新する" : "追加する"}
          </Button>
          <Button type="button" variant="ghost" onClick={onCancel}>
            キャンセル
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
