import { useState } from "react";
import { DEFAULT_SNOOZE_DAYS } from "@maintenance-reminder/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SnoozeButtonProps {
  onClick: (days?: number) => void;
  disabled?: boolean;
}

export function SnoozeButton({ onClick, disabled }: SnoozeButtonProps) {
  const [days, setDays] = useState("");

  function handleClick() {
    onClick(days.trim() === "" ? undefined : Number(days));
  }

  return (
    <div className="flex items-center gap-1">
      <Input
        type="number"
        min={1}
        value={days}
        onChange={(e) => setDays(e.target.value)}
        placeholder={String(DEFAULT_SNOOZE_DAYS)}
        disabled={disabled}
        aria-label="延長日数"
        className="w-16"
      />
      <Button variant="outline" onClick={handleClick} disabled={disabled}>
        もうちょっといける
      </Button>
    </div>
  );
}
