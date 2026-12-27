"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import { ArrowLeft } from "lucide-react";
import { useRef, useState } from "react";
import { UserMenu } from "@/components/session/user-menu";
import { Button } from "@/components/ui/button";
import { useDocument } from "@/hooks/queries/use-documents";
import { useAutosave } from "@/hooks/use-autosave";
import { editorExtensions } from "@/lib/editor-extensions";
import type { DocumentDetail, Person } from "@/types/document";
import { loadPage } from "@/utils/load-page";
import { DocumentTitle, type TitleHandle } from "./document-title";
import { DownloadMenu } from "./download-menu";
import { EditorToolbar } from "./editor-toolbar";
import { SaveProblem } from "./save-problem";
import { SaveStatus } from "./save-status";
import { ShareDialog } from "./share-dialog";

type Props = { user: Person; people: Person[]; initialDocument: DocumentDetail };

export function DocumentEditor({ user, people, initialDocument }: Props) {
  const { data: document } = useDocument(initialDocument);
  const { queue, flush, discard } = useAutosave(initialDocument.id, initialDocument.version);
  const title = useRef<TitleHandle>(null);
  const [copying, setCopying] = useState(false);
  const canEdit = initialDocument.access !== "VIEWER";
  const isOwner = initialDocument.access === "OWNER";

  const editor = useEditor({
    extensions: editorExtensions,
    content: initialDocument.content,
    editable: canEdit,
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "document-body", role: "textbox", "aria-multiline": "true", "aria-label": "Document text" },
    },
    onUpdate: ({ editor: current }) => queue(current.getJSON()),
  });

  const saveEverything = async () => {
    const [titleSaved, contentSaved] = await Promise.all([title.current?.flush() ?? true, flush()]);
    return titleSaved && contentSaved;
  };

  const goBack = async () => {
    if (await saveEverything()) loadPage("/");
  };

  return (
    <div className="min-h-dvh" inert={copying}>
      <header className="print:hidden sticky top-0 z-10 border-b bg-card">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 sm:px-4">
          <Button variant="ghost" size="icon" aria-label="Back to documents" onClick={() => void goBack()}>
            <ArrowLeft />
          </Button>
          <DocumentTitle ref={title} id={document.id} title={document.title} canEdit={canEdit} />
          <div className="ml-auto flex items-center gap-3">
            {canEdit && <SaveStatus onRetry={() => void flush()} />}
            {editor && <DownloadMenu title={document.title} editor={editor} />}
            {isOwner && <ShareDialog document={document} people={people} />}
            <UserMenu user={user} people={people} beforeLeave={saveEverything} />
          </div>
        </div>
        {!isOwner && (
          <p className="bg-shared px-4 py-1.5 text-sm text-shared-foreground">
            {document.owner.name} shared this with you. {canEdit ? "You can edit it." : "You can read it but not change it."}
          </p>
        )}
        {canEdit && editor && <EditorToolbar editor={editor} />}
        {canEdit && editor && (
          <SaveProblem title={document.title} editor={editor} onRetry={() => void flush()} onCopying={setCopying} onDiscard={discard} />
        )}
      </header>
      <main className="print:m-0 print:max-w-none print:border-0 print:p-0 mx-auto my-4 max-w-[816px] bg-card px-5 py-8 sm:my-8 sm:rounded-sm sm:border sm:px-20 sm:py-16">
        {editor ? <EditorContent editor={editor} /> : <div className="min-h-[60vh]" aria-busy="true" />}
      </main>
    </div>
  );
}
