import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { DocumentEditor } from "@/components/editor/document-editor";
import { listPeople, requireUser } from "@/lib/auth/dal";
import { getDocument } from "@/lib/documents";
import { AppError } from "@/lib/errors";

type Props = { params: Promise<{ id: string }> };

const loadDocument = cache(async (id: string) => {
  const user = await requireUser();
  try {
    return { user, document: await getDocument(user.id, id) };
  } catch (error) {
    if (error instanceof AppError && error.code === "not_found") notFound();
    throw error;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { document } = await loadDocument((await params).id);
  return { title: document.title, description: "A document in Foolscap.", robots: { index: false } };
}

export default async function DocumentPage({ params }: Props) {
  const { user, document } = await loadDocument((await params).id);
  return <DocumentEditor user={user} people={await listPeople()} initialDocument={document} />;
}
