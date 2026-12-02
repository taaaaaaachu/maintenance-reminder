import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import * as api from "../api/client.js";

const QUERY_KEY = ["agentConnections"];

/** AIエージェントの接続(MCP)の一覧・手動発行・取り消し。世帯の接続はメンバーの誰でも取り消せる。 */
export function AgentConnectionsCard() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [issuedToken, setIssuedToken] = useState<string | null>(null);
  const connectionsQuery = useQuery({ queryKey: QUERY_KEY, queryFn: api.listAgentConnections });

  const issueMutation = useMutation({
    mutationFn: api.issueAgentToken,
    onSuccess: (issued) => {
      setIssuedToken(issued.token);
      setName("");
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
  const revokeMutation = useMutation({
    mutationFn: api.revokeAgentConnection,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });

  const mcpUrl = `${window.location.origin}/mcp`;
  const error = connectionsQuery.error ?? issueMutation.error ?? revokeMutation.error;

  return (
    <Card>
      <CardHeader>
        <CardTitle>AIエージェントの接続(MCP)</CardTitle>
        <CardDescription>
          AIエージェントに、この世帯のアイテムの閲覧・作成・編集・完了・スヌーズと通知履歴の閲覧を任せられます。
          MCPサーバーのURLは <code className="break-all text-foreground">{mcpUrl}</code> です。OAuthに対応したエージェントはURLを登録するだけで接続でき、
          対応していないエージェントには下でトークンを発行して渡します。
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {error && <p className="text-destructive">エラー: {error.message}</p>}

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            issueMutation.mutate(name);
          }}
        >
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="エージェントの名前"
            maxLength={50}
            aria-label="エージェントの名前"
            className="flex-1"
          />
          <Button type="submit" variant="outline" disabled={issueMutation.isPending || name.trim() === ""}>
            トークンを発行
          </Button>
        </form>

        {issuedToken && (
          <label className="grid gap-1.5">
            <span className="text-amber-700 dark:text-amber-500">
              発行したトークン(この画面を離れると二度と表示されません)
            </span>
            <Input type="text" readOnly value={issuedToken} onFocus={(e) => e.target.select()} className="font-mono" />
          </label>
        )}

        {connectionsQuery.isLoading ? (
          <p className="text-muted-foreground">読み込み中...</p>
        ) : (
          <ul className="flex flex-col divide-y">
            {(connectionsQuery.data ?? []).length === 0 && <li className="py-2 text-muted-foreground">接続はありません</li>}
            {(connectionsQuery.data ?? []).map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-2 py-2">
                <div className="min-w-0">
                  <p className="font-medium">{c.name}</p>
                  <p className="break-all text-xs text-muted-foreground">
                    {c.origin} ・ {c.issuerEmail} ・ 最終使用 {new Date(c.lastUsedAt).toLocaleString("ja-JP")}
                  </p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (confirm(`「${c.name}」の接続を取り消しますか?`)) revokeMutation.mutate(c.id);
                  }}
                  disabled={revokeMutation.isPending}
                >
                  取り消す
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
