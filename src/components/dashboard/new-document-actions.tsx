"use client";

import { FileUp, Loader2, Plus } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCreateDocument, useImportDocument } from "@/hooks/mutations/use-document-mutations";
import { IMPORT_EXTENSIONS, MAX_IMPORT_BYTES } from "@/lib/import-rules";

export function NewDocumentActions() {
  const input = useRef<HTMLInputElement>(null);
  const create = useCreateDocument();
  const importFile = useImportDocument();
  const creating = create.isPending || create.isSuccess;
  const importing = importFile.isPending || importFile.isSuccess;

  const chooseFile = (file: File | undefined) => {
    if (!file) return;
    if (!IMPORT_EXTENSIONS.some((extension) => file.name.toLowerCase().endsWith(extension))) {
      toast.error(`Choose a ${IMPORT_EXTENSIONS.join(", ")} file.`);
    } else if (file.size > MAX_IMPORT_BYTES) {
      toast.error("Choose a file smaller than 1 MB.");
    } else {
      importFile.mutate(file);
    }
  };

  return (
    <div className="flex flex-col gap-2 sm:items-end">
      <div className="flex gap-2">
        <Button variant="outline" disabled={creating || importing} onClick={() => input.current?.click()}>
          {importing ? <Loader2 className="animate-spin" /> : <FileUp />}
          {importing ? "Importing" : "Import file"}
        </Button>
        <Button disabled={creating || importing} onClick={() => create.mutate({})}>
          {creating ? <Loader2 className="animate-spin" /> : <Plus />}
          New document
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Imports {IMPORT_EXTENSIONS.join(", ")} up to 1 MB. Images are left out.
      </p>
      <input
        ref={input}
        type="file"
        aria-label="File to import"
        accept={IMPORT_EXTENSIONS.join(",")}
        className="hidden"
        onChange={(event) => {
          chooseFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </div>
  );
}
