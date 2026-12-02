export function daysUntil(dateString: string): number {
  const today = new Date();
  const due = new Date(`${dateString}T00:00:00`);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.ceil((due.getTime() - new Date(today.toDateString()).getTime()) / msPerDay);
}

export function dueBadgeClass(days: number): string {
  if (days < 0) return "bg-destructive/10 text-destructive";
  if (days <= 3) return "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-400";
  return "bg-secondary text-secondary-foreground";
}

export function dueLabel(days: number): string {
  if (days < 0) return `${Math.abs(days)}日超過`;
  if (days === 0) return "本日";
  return `あと${days}日`;
}
