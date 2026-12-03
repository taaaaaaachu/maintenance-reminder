import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ItemHistoryEntry } from "@maintenance-reminder/shared";
import { Button } from "@/components/ui/button";
import * as api from "../api/client.js";

function daysBetween(fromDateString: string, toDateString: string): number {
  const from = new Date(`${fromDateString}T00:00:00Z`).getTime();
  const to = new Date(`${toDateString}T00:00:00Z`).getTime();
  return Math.round((to - from) / (24 * 60 * 60 * 1000));
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

function computeStats(history: ItemHistoryEntry[]) {
  const completions = history.filter(
    (h): h is ItemHistoryEntry & { completedDate: string } => h.eventType === "complete" && h.completedDate !== null,
  );

  const intervals: number[] = [];
  for (let i = 0; i < completions.length - 1; i++) {
    intervals.push(daysBetween(completions[i + 1]!.completedDate, completions[i]!.completedDate));
  }

  const delays = completions.map((c) => daysBetween(c.nextDueAtBefore, c.completedDate));

  return { avgInterval: average(intervals), avgDelay: average(delays) };
}

function actorSuffix(entry: ItemHistoryEntry): string {
  const actor = entry.actorDisplayName ?? entry.actorEmail;
  return actor ? `(${actor})` : "";
}

function eventLabel(entry: ItemHistoryEntry): string {
  if (entry.eventType === "complete") return `${entry.completedDate} お手入れ完了${actorSuffix(entry)}`;
  return `${entry.occurredAt.slice(0, 10)} ${entry.snoozeDays}日スヌーズ${actorSuffix(entry)}`;
}

interface ItemHistorySectionProps {
  itemId: string;
}

export function ItemHistorySection({ itemId }: ItemHistorySectionProps) {
  const [expanded, setExpanded] = useState(false);
  const historyQuery = useQuery({
    queryKey: ["itemHistory", itemId],
    queryFn: () => api.getItemHistory(itemId),
    enabled: expanded,
  });

  return (
    <div>
      <Button variant="link" size="xs" className="px-0 text-muted-foreground" onClick={() => setExpanded((prev) => !prev)}>
        {expanded ? "履歴を閉じる" : "履歴を見る"}
      </Button>

      {expanded && (
        <div className="mt-1 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
          {historyQuery.isLoading && <p>読み込み中...</p>}
          {historyQuery.isError && <p className="text-destructive">読み込みに失敗しました</p>}
          {historyQuery.data && historyQuery.data.length === 0 && <p>まだ履歴がありません。</p>}
          {historyQuery.data && historyQuery.data.length > 0 && (
            <>
              {(() => {
                const { avgInterval, avgDelay } = computeStats(historyQuery.data);
                return (
                  <p className="mb-2">
                    {avgInterval !== null && <>実績の平均間隔: 約{avgInterval.toFixed(1)}日 / </>}
                    {avgDelay !== null && (
                      <>
                        平均{avgDelay >= 0 ? "遅延" : "前倒し"}: {Math.abs(avgDelay).toFixed(1)}日
                      </>
                    )}
                  </p>
                );
              })()}
              <ul className="flex flex-col gap-1">
                {historyQuery.data.map((entry) => (
                  <li key={entry.id} className="text-foreground">
                    {eventLabel(entry)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
