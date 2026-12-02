import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { getMe } from "./api/client.js";
import { ItemListPage } from "./pages/ItemListPage.js";
import { SettingsPage } from "./pages/SettingsPage.js";
import { NotificationLogPage } from "./pages/NotificationLogPage.js";

type Tab = "items" | "settings" | "log";

const TABS: { id: Tab; label: string }[] = [
  { id: "items", label: "アイテム" },
  { id: "settings", label: "通知設定" },
  { id: "log", label: "通知履歴" },
];

function highlightItemIdsFromUrl(): string[] {
  const params = new URLSearchParams(window.location.search);
  const items = params.get("items");
  if (items) return items.split(",").map((id) => id.trim()).filter(Boolean);
  const item = params.get("item");
  return item ? [item] : [];
}

export function App() {
  const [highlightItemIds] = useState<string[]>(highlightItemIdsFromUrl);
  const [tab, setTab] = useState<Tab>("items");
  const meQuery = useQuery({ queryKey: ["me"], queryFn: getMe });

  return (
    <div className="min-h-screen">
      <header className="border-b px-4 py-3">
        <div className="mx-auto flex max-w-2xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-semibold">お手入れリマインダー</h1>
          <nav className="flex flex-wrap items-center gap-1">
            {TABS.map((t) => (
              <Button
                key={t.id}
                variant={tab === t.id ? "default" : "ghost"}
                aria-pressed={tab === t.id}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </Button>
            ))}
            {meQuery.data?.isAdmin && (
              <Button variant="ghost" className="text-muted-foreground" asChild>
                <a href="/admin">管理画面</a>
              </Button>
            )}
            <Button variant="ghost" className="text-muted-foreground" asChild>
              <a href="/cdn-cgi/access/logout">ログアウト</a>
            </Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-6">
        {tab === "items" && <ItemListPage highlightItemIds={highlightItemIds} />}
        {tab === "settings" && <SettingsPage />}
        {tab === "log" && <NotificationLogPage />}
      </main>
    </div>
  );
}
