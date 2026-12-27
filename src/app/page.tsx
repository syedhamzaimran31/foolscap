import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/dashboard";
import { listPeople, requireUser } from "@/lib/auth/dal";
import { listDocuments } from "@/lib/documents";

export const metadata: Metadata = {
  title: "Documents",
  description: "Documents you own and documents shared with you.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const user = await requireUser();
  const [documents, people] = await Promise.all([listDocuments(user.id), listPeople()]);
  return <Dashboard user={user} people={people} initialDocuments={documents} />;
}
