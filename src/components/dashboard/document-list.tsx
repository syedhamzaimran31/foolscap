"use client";

import { FileText, Users } from "lucide-react";
import type { DocumentSummary } from "@/types/document";
import { formatRelative } from "@/utils/format-relative";
import { DeleteDocumentButton } from "./delete-document-button";

function SharingNote({ document }: { document: DocumentSummary }) {
  if (document.access !== "OWNER") {
    return (
      <span className="rounded-sm bg-shared px-1.5 py-0.5 text-shared-foreground">
        From {document.ownerName}, {document.access === "EDITOR" ? "can edit" : "view only"}
      </span>
    );
  }
  return <span>{document.sharedWith.length ? `Shared with ${document.sharedWith.join(", ")}` : "Only you"}</span>;
}

export function DocumentList({ title, documents, empty }: { title: string; documents: DocumentSummary[]; empty: string }) {
  return (
    <section className="mt-8">
      <h2 className="font-semibold">{title}</h2>
      {documents.length === 0 ? (
        <p className="mt-3 rounded-lg border border-dashed border-input px-4 py-6 text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-3 divide-y overflow-hidden rounded-lg border bg-card">
          {documents.map((document) => {
            const Icon = document.access === "OWNER" ? FileText : Users;
            return (
              <li key={document.id} className="relative flex items-center gap-3 px-4 py-3 hover:bg-accent/50">
                <Icon
                  aria-hidden
                  className={document.access === "OWNER" ? "size-5 shrink-0 text-primary" : "size-5 shrink-0 text-shared-foreground"}
                />
                <div className="min-w-0 flex-1">
                  <a
                    href={`/documents/${document.id}`}
                    className="block truncate font-medium outline-none after:absolute after:inset-0 focus-visible:underline"
                  >
                    {document.title}
                  </a>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                    <SharingNote document={document} />
                    <time dateTime={document.updatedAt} suppressHydrationWarning>
                      Edited {formatRelative(document.updatedAt)}
                    </time>
                  </p>
                </div>
                {document.access === "OWNER" && <DeleteDocumentButton document={document} />}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
