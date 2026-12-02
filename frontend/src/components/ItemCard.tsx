import type { Item } from "@maintenance-reminder/shared";
import { AlarmClock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CompleteButton } from "./CompleteButton.js";
import { SnoozeButton } from "./SnoozeButton.js";
import { daysUntil, dueBadgeClass, dueLabel } from "./dueStatus.js";
import { ItemHistorySection } from "./ItemHistorySection.js";

const FREQUENT_SNOOZE_THRESHOLD = 2;

interface ItemCardProps {
  item: Item;
  onComplete: () => void;
  onSnooze: (days?: number) => void;
  onEdit: () => void;
  onDelete: () => void;
  isMutating?: boolean;
  isHighlighted?: boolean;
}

export function ItemCard({ item, onComplete, onSnooze, onEdit, onDelete, isMutating, isHighlighted }: ItemCardProps) {
  const days = daysUntil(item.nextDueAt);

  return (
    <Card className={cn(isHighlighted && "ring-2 ring-amber-400")}>
      <CardHeader>
        <CardTitle>{item.name}</CardTitle>
        {item.category && <CardDescription>{item.category}</CardDescription>}
        <CardAction>
          <Badge className={dueBadgeClass(days)}>
            {dueLabel(days)}({item.nextDueAt})
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {item.recentSnoozeCount >= FREQUENT_SNOOZE_THRESHOLD && (
          <Badge variant="outline" className="border-amber-600/50 text-amber-700 dark:text-amber-500">
            <AlarmClock />
            先延ばし中(直近30日で{item.recentSnoozeCount}回スヌーズ)
          </Badge>
        )}

        {item.memo && <p>{item.memo}</p>}

        <p className="text-xs text-muted-foreground">
          お手入れ間隔: {item.intervalDays}日 / 前回: {item.lastDoneAt ?? "記録なし"} / 通知: {item.notifyTime}
          {item.notifyDaysBefore > 0 && `(${item.notifyDaysBefore}日前から)`}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <CompleteButton onClick={onComplete} disabled={isMutating} />
          <SnoozeButton onClick={onSnooze} disabled={isMutating} />
          <Button variant="ghost" onClick={onEdit}>
            編集
          </Button>
          <Button variant="destructive" onClick={onDelete}>
            削除
          </Button>
        </div>

        <ItemHistorySection itemId={item.id} />
      </CardContent>
    </Card>
  );
}
