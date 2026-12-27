"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { useForm } from "react-hook-form";
import { useRenameDocument } from "@/hooks/mutations/use-document-mutations";
import { MAX_TITLE_LENGTH, titleSchema, type TitleInput } from "@/schemas/document";
import { useSaveStatusStore } from "@/stores/save-status-store";

export type TitleHandle = { flush: () => Promise<boolean> };

type Props = { id: string; title: string; canEdit: boolean; ref?: Ref<TitleHandle> };

export function DocumentTitle({ id, title, canEdit, ref }: Props) {
  const { mutateAsync } = useRenameDocument(id);
  const setTitleChanged = useSaveStatusStore((state) => state.setTitleChanged);
  const { register, getValues, trigger, reset, formState } = useForm<TitleInput>({
    resolver: zodResolver(titleSchema),
    values: { title },
    resetOptions: { keepDirtyValues: true },
  });
  const { isDirty } = formState;
  const savedTitle = useRef(title);
  const saving = useRef<Promise<boolean> | null>(null);

  const save = async () => {
    let next = getValues("title").trim();
    while (next !== savedTitle.current) {
      if (!(await trigger())) return false;
      try {
        savedTitle.current = (await mutateAsync({ title: next })).title;
      } catch {
        reset({ title: savedTitle.current });
        return false;
      }
      const latest = getValues("title").trim();
      if (latest === next) break;
      next = latest;
    }
    reset({ title: savedTitle.current });
    return true;
  };

  const flush = () => {
    saving.current ??= save().finally(() => {
      saving.current = null;
    });
    return saving.current;
  };

  useImperativeHandle(ref, () => ({ flush }));

  useEffect(() => {
    setTitleChanged(isDirty);
    return () => setTitleChanged(false);
  }, [isDirty, setTitleChanged]);

  useEffect(() => {
    savedTitle.current = title;
  }, [title]);

  useEffect(() => {
    if (!canEdit) return;
    const warn = (event: BeforeUnloadEvent) => {
      if (saving.current || getValues("title").trim() !== savedTitle.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [canEdit, getValues]);

  if (!canEdit) return <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">{title}</h1>;

  return (
    <form
      className="min-w-0 flex-1 basis-40"
      onBlur={() => void flush()}
      onSubmit={(event) => {
        event.preventDefault();
        (document.activeElement as HTMLElement | null)?.blur();
      }}
    >
      <h1 className="sr-only">{title}</h1>
      <input
        {...register("title")}
        aria-label="Document title"
        maxLength={MAX_TITLE_LENGTH}
        autoComplete="off"
        placeholder="Untitled document"
        className="w-full max-w-md truncate rounded-md border border-transparent px-2 py-1 text-lg font-semibold outline-none hover:border-input focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
      />
    </form>
  );
}
