"use client";

import { useIsMutating } from "@tanstack/react-query";
import { Check, CircleAlert, Loader2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { queryKeys } from "@/constants/query-keys";
import { useSaveStatusStore, type SaveStatus as Status } from "@/stores/save-status-store";

const display: Record<Status, { label: string; Icon: typeof Check; className: string }> = {
  saved: { label: "Saved", Icon: Check, className: "text-muted-foreground" },
  unsaved: { label: "Editing", Icon: Pencil, className: "text-muted-foreground" },
  saving: { label: "Saving", Icon: Loader2, className: "text-muted-foreground [&_svg]:animate-spin" },
  failed: { label: "Not saved", Icon: CircleAlert, className: "text-destructive" },
  conflict: { label: "Not saved", Icon: CircleAlert, className: "text-destructive" },
  blocked: { label: "Not saved", Icon: CircleAlert, className: "text-destructive" },
  account: { label: "Not saved", Icon: CircleAlert, className: "text-destructive" },
  oversized: { label: "Not saved", Icon: CircleAlert, className: "text-destructive" },
};

export function SaveStatus({ onRetry }: { onRetry: () => void }) {
  const status = useSaveStatusStore((state) => state.status);
  const renaming = useIsMutating({ mutationKey: queryKeys.documents.rename }) > 0;
  const message = useSaveStatusStore((state) => state.message);
  const titleChanged = useSaveStatusStore((state) => state.titleChanged);
  const titleStatus = renaming ? "saving" : titleChanged ? "unsaved" : "saved";
  const { label, Icon, className } = display[status === "saved" ? titleStatus : status];
  return (
    <div className="flex items-center gap-1">
      <p role="status" title={message ?? undefined} className={`flex items-center gap-1.5 text-sm ${className}`}>
        <Icon className="size-4" aria-hidden />
        {label}
      </p>
      {status === "failed" && (
        <Button variant="link" size="sm" className="px-1" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
