"use client";

import type { Editor } from "@tiptap/react";
import { Button } from "@/components/ui/button";
import { useCreateDocument } from "@/hooks/mutations/use-document-mutations";
import { useSaveStatusStore } from "@/stores/save-status-store";

type Props = { title: string; editor: Editor; onRetry: () => void; onCopying: (copying: boolean) => void; onDiscard: () => void };

export function SaveProblem({ title, editor, onRetry, onCopying, onDiscard }: Props) {
  const status = useSaveStatusStore((state) => state.status);
  const message = useSaveStatusStore((state) => state.message);
  const copy = useCreateDocument();
  if (!["conflict", "blocked", "account", "oversized"].includes(status)) return null;

  const keepCopy = () => {
    onCopying(true);
    copy.mutate(
      { title: `${title.slice(0, 100)} (my copy)`, content: editor.getJSON() },
      { onSuccess: onDiscard, onError: () => onCopying(false) },
    );
  };

  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 border-t bg-destructive/10 px-4 py-3 text-sm">
      <p className="min-w-60 flex-1">
        <strong>{message}</strong> Your latest changes are still on this screen but are not saved.{status === "oversized" && " Undo or remove some of the text to continue."}
      </p>
      {status === "account" && (
        <Button size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
      {(status === "conflict" || status === "blocked") && (
        <Button size="sm" disabled={copy.isPending} onClick={keepCopy}>
          Save mine as a new document
        </Button>
      )}
      <Button
        size="sm"
        variant="outline"
        disabled={copy.isPending}
        onClick={() => {
          onDiscard();
          window.location.reload();
        }}
      >
        Discard mine and reload
      </Button>
    </div>
  );
}
