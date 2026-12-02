import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import * as adminApi from "../api/adminClient.js";

export function AdminApp() {
  const queryClient = useQueryClient();
  const householdsQuery = useQuery({ queryKey: ["admin", "households"], queryFn: adminApi.listHouseholds });

  const [newHouseholdName, setNewHouseholdName] = useState("");
  const [memberInputs, setMemberInputs] = useState<Record<string, { email: string; displayName: string }>>({});
  const [issuedCodes, setIssuedCodes] = useState<Record<string, string>>({});

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ["admin", "households"] });
  }

  const createHouseholdMutation = useMutation({
    mutationFn: (name: string) => adminApi.createHousehold({ name }),
    onSuccess: () => {
      setNewHouseholdName("");
      invalidate();
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: ({ householdId, email, displayName }: { householdId: string; email: string; displayName: string }) =>
      adminApi.addHouseholdMember(householdId, { email, displayName: displayName || null }),
    onSuccess: (_data, { householdId }) => {
      setMemberInputs((prev) => ({ ...prev, [householdId]: { email: "", displayName: "" } }));
      invalidate();
    },
  });

  const createInviteMutation = useMutation({
    mutationFn: (householdId: string) => adminApi.createInvite(householdId),
    onSuccess: (data, householdId) => {
      setIssuedCodes((prev) => ({ ...prev, [householdId]: data.code }));
    },
  });

  const deleteHouseholdMutation = useMutation({
    mutationFn: (householdId: string) => adminApi.deleteHousehold(householdId),
    onSuccess: () => invalidate(),
  });

  if (householdsQuery.isLoading) return <p className="p-4 text-muted-foreground">読み込み中...</p>;
  if (householdsQuery.isError) {
    return <p className="p-4 text-destructive">読み込みに失敗しました: {String(householdsQuery.error)}</p>;
  }

  const households = householdsQuery.data ?? [];

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b px-4 py-3">
        <h1 className="text-xl font-semibold">世帯管理</h1>
        <Button variant="ghost" className="text-muted-foreground" asChild>
          <a href="/cdn-cgi/access/logout">ログアウト</a>
        </Button>
      </header>
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
        <Card>
          <CardHeader>
            <CardTitle>世帯を追加</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newHouseholdName.trim()) createHouseholdMutation.mutate(newHouseholdName.trim());
              }}
              className="flex gap-2"
            >
              <Input
                type="text"
                required
                value={newHouseholdName}
                onChange={(e) => setNewHouseholdName(e.target.value)}
                placeholder="例: 実家"
                className="flex-1"
              />
              <Button type="submit" disabled={createHouseholdMutation.isPending}>
                追加
              </Button>
            </form>
          </CardContent>
        </Card>

        {households.map((household) => {
          const memberInput = memberInputs[household.id] ?? { email: "", displayName: "" };
          const issuedCode = issuedCodes[household.id];
          return (
            <Card key={household.id}>
              <CardHeader>
                <CardTitle>{household.name}</CardTitle>
                <CardAction>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      if (
                        confirm(
                          `「${household.name}」を削除しますか?\nこの世帯のアイテム・通知履歴・通知設定もすべて完全に削除され、元に戻せません。`,
                        )
                      ) {
                        deleteHouseholdMutation.mutate(household.id);
                      }
                    }}
                    disabled={deleteHouseholdMutation.isPending}
                  >
                    削除
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <ul className="flex flex-col gap-1 text-muted-foreground">
                  {household.members.map((member) => (
                    <li key={member.id}>
                      {member.displayName ? `${member.displayName} (${member.email})` : member.email}
                    </li>
                  ))}
                  {household.members.length === 0 && <li>メンバーがいません</li>}
                </ul>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (memberInput.email.trim()) {
                      addMemberMutation.mutate({
                        householdId: household.id,
                        email: memberInput.email.trim(),
                        displayName: memberInput.displayName.trim(),
                      });
                    }
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <Input
                    type="email"
                    required
                    placeholder="メールアドレス"
                    value={memberInput.email}
                    onChange={(e) =>
                      setMemberInputs((prev) => ({
                        ...prev,
                        [household.id]: { ...memberInput, email: e.target.value },
                      }))
                    }
                    className="w-auto min-w-40 flex-1"
                  />
                  <Input
                    type="text"
                    placeholder="表示名(任意)"
                    value={memberInput.displayName}
                    onChange={(e) =>
                      setMemberInputs((prev) => ({
                        ...prev,
                        [household.id]: { ...memberInput, displayName: e.target.value },
                      }))
                    }
                    className="w-auto min-w-32 flex-1"
                  />
                  <Button type="submit" variant="outline" disabled={addMemberMutation.isPending}>
                    メンバー追加
                  </Button>
                </form>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => createInviteMutation.mutate(household.id)}
                    disabled={createInviteMutation.isPending}
                  >
                    LINE招待コードを発行
                  </Button>
                  {issuedCode && (
                    <code className="rounded-md bg-muted px-2 py-1 font-mono text-sm">{issuedCode}</code>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </main>
    </div>
  );
}
