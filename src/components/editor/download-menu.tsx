"use client";

import type { Editor } from "@tiptap/react";
import { Download, FileText, Loader2, Printer } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { downloadBlob, fileNameFor, printWithTitle } from "@/utils/download";

export function DownloadMenu({ title, editor }: { title: string; editor: Editor }) {
  const [busy, setBusy] = useState(false);

  const downloadWord = async () => {
    setBusy(true);
    try {
      const { toDocxBlob } = await import("@/lib/export-docx");
      downloadBlob(await toDocxBlob(title, editor.getJSON()), fileNameFor(title, "docx"));
    } catch {
      toast.error("The Word file could not be created. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={busy} aria-label="Download" title="Download">
          {busy ? <Loader2 className="animate-spin" /> : <Download />}
          <span className="hidden sm:inline">Download</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" collisionPadding={12} className="w-64 max-sm:w-56">
        <DropdownMenuItem onSelect={() => void downloadWord()}>
          <FileText />
          Word document (.docx)
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setTimeout(() => printWithTitle(title), 200)}>
          <Printer />
          <span>
            PDF document (.pdf)
            <span className="block text-xs text-muted-foreground">Choose “Save as PDF” in the next window</span>
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
