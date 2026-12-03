import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CompleteButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function CompleteButton({ onClick, disabled }: CompleteButtonProps) {
  return (
    <Button onClick={onClick} disabled={disabled}>
      <Check />
      お手入れ完了
    </Button>
  );
}
