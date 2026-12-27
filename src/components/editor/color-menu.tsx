import { Ban, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePopupFocus } from "@/hooks/use-popup-focus";

type Props = {
  label: string;
  Icon: LucideIcon;
  colors: { label: string; value: string }[];
  current?: string;
  resetLabel: string;
  onChange: (color: string | null) => void;
};

export function ColorMenu({ label, Icon, colors, current, resetLabel, onChange }: Props) {
  const { markApplied, onCloseAutoFocus } = usePopupFocus();
  const choose = (color: string | null) => {
    markApplied();
    onChange(color);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={label} title={label} className="relative max-sm:size-11">
          <Icon />
          <span
            aria-hidden
            className="absolute inset-x-1.5 bottom-1 h-0.5 rounded-full bg-foreground"
            style={{ backgroundColor: current }}
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent onCloseAutoFocus={onCloseAutoFocus}>
        <DropdownMenuItem onSelect={() => choose(null)}>
          <Ban />
          {resetLabel}
        </DropdownMenuItem>
        {colors.map((color) => (
          <DropdownMenuItem key={color.value} onSelect={() => choose(color.value)}>
            <span aria-hidden className="size-4 rounded-sm border" style={{ backgroundColor: color.value }} />
            {color.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
