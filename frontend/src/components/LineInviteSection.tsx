import { useQuery } from "@tanstack/react-query";
import * as api from "../api/client.js";

export function LineInviteSection() {
  const inviteQuery = useQuery({ queryKey: ["lineInvite"], queryFn: api.getLineInviteUrl });

  if (inviteQuery.isLoading) return null;

  const url = inviteQuery.data?.url ?? null;

  return (
    <div className="flex flex-col gap-2 rounded-lg bg-muted p-3">
      <p className="text-muted-foreground">
        下の友だち追加リンク(またはLINE公式アカウントマネージャーで発行されるQRコード)を家族に共有し、友だち追加後、管理者から個別に伝えられた招待コードをトーク画面に送信してもらってください。招待コードが正しければ、自動的に通知の宛先として登録されます。
      </p>

      {url && (
        <a href={url} target="_blank" rel="noreferrer" className="break-all underline underline-offset-4">
          {url}
        </a>
      )}
    </div>
  );
}
