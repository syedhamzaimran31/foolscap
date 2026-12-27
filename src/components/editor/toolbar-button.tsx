import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = { label: string; Icon: LucideIcon; pressed?: boolean; disabled?: boolean; onClick: () => void };

export function ToolbarButton({ label, Icon, pressed, disabled, onClick }: Props) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className="max-sm:size-11 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
    >
      <Icon />
    </Button>
  );
}

export const ToolbarDivider = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-border" />;
