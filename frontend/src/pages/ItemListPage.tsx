import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateItemInput, Item, UpdateItemInput } from "@maintenance-reminder/shared";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import * as api from "../api/client.js";
import { ItemCard } from "../components/ItemCard.js";
import { daysUntil } from "../components/dueStatus.js";
import { ItemFormPage } from "./ItemFormPage.js";

interface ItemListPageProps {
  highlightItemIds?: string[];
}

export function ItemListPage({ highlightItemIds = [] }: ItemListPageProps) {
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [overdueOnly, setOverdueOnly] = useState(false);

  const itemsQuery = useQuery({ queryKey: ["items"], queryFn: () => api.listItems() });
  const defaultNotifyTimeQuery = useQuery({
    queryKey: ["defaultNotifyTime"],
    queryFn: api.getDefaultNotifyTime,
  });
  const items = useMemo(() => itemsQuery.data ?? [], [itemsQuery.data]);
  const categories = useMemo(
    () => Array.from(new Set(items.map((item) => item.category).filter((c): c is string => !!c))).sort(),
    [items],
  );

  useEffect(() => {
    if (highlightItemIds.length > 0) {
      setCategoryFilter("");
      setOverdueOnly(false);
    }
  }, [highlightItemIds]);

  useEffect(() => {
    if (highlightItemIds.length === 0 || items.length === 0) return;
    document.getElementById(`item-${highlightItemIds[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [highlightItemIds, items.length]);

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ["items"] });
  }

  const createMutation = useMutation({
    mutationFn: (input: CreateItemInput) => api.createItem(input),
    onSuccess: () => {
      invalidate();
      setIsAdding(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateItemInput }) => api.updateItem(id, input),
    onSuccess: () => {
      invalidate();
      setEditingItem(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteItem(id),
    onSuccess: invalidate,
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => api.completeItem(id),
    onSuccess: invalidate,
  });

  const snoozeMutation = useMutation({
    mutationFn: ({ id, days }: { id: string; days?: number }) => api.snoozeItem(id, { days }),
    onSuccess: invalidate,
  });

  if (itemsQuery.isLoading) return <p className="text-muted-foreground">読み込み中...</p>;
  if (itemsQuery.isError) return <p className="text-destructive">読み込みに失敗しました: {String(itemsQuery.error)}</p>;

  const filteredItems = items
    .filter((item) => !categoryFilter || item.category === categoryFilter)
    .filter((item) => !overdueOnly || daysUntil(item.nextDueAt) < 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">お手入れアイテム一覧</h2>
        {!isAdding && <Button onClick={() => setIsAdding(true)}>+ アイテムを追加</Button>}
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap items-center gap-4">
          {categories.length > 0 && (
            <div className="flex items-center gap-2">
              <Label htmlFor="category-filter" className="font-normal text-muted-foreground">
                ジャンルで絞り込み
              </Label>
              <NativeSelect
                id="category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <NativeSelectOption value="">すべて</NativeSelectOption>
                {categories.map((c) => (
                  <NativeSelectOption key={c} value={c}>
                    {c}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Checkbox
              id="overdue-only"
              checked={overdueOnly}
              onCheckedChange={(checked) => setOverdueOnly(checked === true)}
            />
            <Label htmlFor="overdue-only" className="font-normal text-muted-foreground">
              期限切れのみ表示
            </Label>
          </div>
        </div>
      )}

      {isAdding && (
        <ItemFormPage
          categories={categories}
          defaultNotifyTime={defaultNotifyTimeQuery.data?.time}
          onSubmit={(input) => createMutation.mutate(input as CreateItemInput)}
          onCancel={() => setIsAdding(false)}
          isSubmitting={createMutation.isPending}
        />
      )}

      {items.length === 0 && !isAdding && (
        <p className="text-sm text-muted-foreground">まだアイテムが登録されていません。「+ アイテムを追加」から登録してください。</p>
      )}

      {items.length > 0 && filteredItems.length === 0 && (
        <p className="text-sm text-muted-foreground">該当するアイテムがありません。</p>
      )}

      <div className="flex flex-col gap-3">
        {filteredItems.map((item) => (
          <div key={item.id} id={`item-${item.id}`}>
            {editingItem?.id === item.id ? (
              <ItemFormPage
                initialItem={item}
                categories={categories}
                onSubmit={(input) => updateMutation.mutate({ id: item.id, input: input as UpdateItemInput })}
                onCancel={() => setEditingItem(null)}
                isSubmitting={updateMutation.isPending}
              />
            ) : (
              <ItemCard
                item={item}
                onComplete={() => completeMutation.mutate(item.id)}
                onSnooze={(days) => snoozeMutation.mutate({ id: item.id, days })}
                onEdit={() => setEditingItem(item)}
                onDelete={() => {
                  if (confirm(`「${item.name}」を削除しますか?`)) deleteMutation.mutate(item.id);
                }}
                isMutating={completeMutation.isPending || snoozeMutation.isPending}
                isHighlighted={highlightItemIds.includes(item.id)}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
