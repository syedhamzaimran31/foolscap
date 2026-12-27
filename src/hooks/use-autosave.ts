import type { JSONContent } from "@tiptap/core";
import { useCallback, useEffect, useRef } from "react";
import { useSaveContent } from "@/hooks/mutations/use-document-mutations";
import { ApiError } from "@/services/api-client";
import { useSaveStatusStore } from "@/stores/save-status-store";

const SAVE_DELAY_MS = 800;
const RETRY_DELAY_MS = 5_000;

export function useAutosave(documentId: string, initialVersion: number) {
  const { mutateAsync } = useSaveContent(documentId);
  const setStatus = useSaveStatusStore((state) => state.setStatus);
  const version = useRef(initialVersion);
  const pending = useRef<JSONContent | null>(null);
  const running = useRef<Promise<boolean> | null>(null);
  const stopped = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const flushRef = useRef<() => Promise<boolean>>(async () => true);

  const drain = useCallback(async () => {
    while (pending.current && !stopped.current) {
      const content = pending.current;
      pending.current = null;
      setStatus("saving");
      try {
        version.current = (await mutateAsync({ content, version: version.current })).version;
      } catch (error) {
        pending.current ??= content;
        const { status, message } = error instanceof ApiError ? error : { status: 0, message: "Could not save." };
        if (status === 400 || status === 413) {
          setStatus("oversized", message);
        } else if (status === 401) {
          setStatus("account", message);
        } else if ([403, 404, 409].includes(status)) {
          stopped.current = true;
          setStatus(status === 409 ? "conflict" : "blocked", message);
        } else {
          setStatus("failed", message);
          timer.current = setTimeout(() => void flushRef.current(), RETRY_DELAY_MS);
        }
        return false;
      }
    }
    if (stopped.current) return false;
    setStatus("saved");
    return true;
  }, [mutateAsync, setStatus]);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    if (!running.current && !pending.current) return Promise.resolve(!stopped.current);
    running.current ??= drain().finally(() => {
      running.current = null;
    });
    return running.current;
  }, [drain]);

  const queue = useCallback(
    (content: JSONContent) => {
      pending.current = content;
      if (stopped.current) return;
      if (!running.current) setStatus("unsaved");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), SAVE_DELAY_MS);
    },
    [flush, setStatus],
  );

  const discard = useCallback(() => {
    stopped.current = true;
    pending.current = null;
    clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);

  useEffect(() => {
    setStatus("saved");
    const warn = (event: BeforeUnloadEvent) => {
      if (pending.current || running.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      clearTimeout(timer.current);
    };
  }, [setStatus]);

  return { queue, flush, discard };
}
