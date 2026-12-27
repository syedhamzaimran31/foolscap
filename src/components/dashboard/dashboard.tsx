"use client";

import { UserMenu } from "@/components/session/user-menu";
import { site } from "@/config/site";
import { useDocuments } from "@/hooks/queries/use-documents";
import type { DocumentLists, Person } from "@/types/document";
import { DocumentList } from "./document-list";
import { NewDocumentActions } from "./new-document-actions";

type Props = { user: Person; people: Person[]; initialDocuments: DocumentLists };

export function Dashboard({ user, people, initialDocuments }: Props) {
  const { data: documents, isError } = useDocuments(initialDocuments);
  return (
    <>
      <header className="border-b bg-card">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-5">
          <span className="font-document text-xl font-semibold text-primary">{site.name}</span>
          <UserMenu user={user} people={people} />
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-5 py-8 sm:py-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-2xl font-semibold">Documents</h1>
          <NewDocumentActions />
        </div>
        {isError && (
          <p role="alert" className="mt-6 text-sm text-destructive">
            This list may be out of date because we could not reach the server.
          </p>
        )}
        <DocumentList
          title="Owned by you"
          documents={documents.owned}
          empty="You have no documents yet. Create one, or import a file you already have."
        />
        <DocumentList
          title="Shared with you"
          documents={documents.shared}
          empty="When someone shares a document with you, it appears here."
        />
      </main>
    </>
  );
}
