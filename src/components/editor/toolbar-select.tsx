import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePopupFocus } from "@/hooks/use-popup-focus";
import { cn } from "cn";

type Option = { label: string; value: string; fontFamily?: string };
type Props = { label: string; value: string; options: Option[]; className?: string; onChange: (value: string) => void };

export function ToolbarSelect({ label, value, options, className, onChange }: Props) {
  const { markApplied, onCloseAutoFocus } = usePopupFocus();
  const isListed = options.some((option) => option.value === value);
  return (
    <Select value={isListed ? value : ""} onValueChange={(next) => {
        markApplied();
        onChange(next);
      }}>
      <SelectTrigger
        size="sm"
        aria-label={label}
        title={label}
        className={cn("shrink-0 border-transparent px-2 shadow-none hover:bg-accent", className)}
      >
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent position="popper" onCloseAutoFocus={onCloseAutoFocus}>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} style={{ fontFamily: option.fontFamily }}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
