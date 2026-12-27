import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { SignInOptions } from "@/components/session/sign-in-options";
import { site } from "@/config/site";
import { getCurrentUser, listPeople } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Choose a demo account",
  description: `Open ${site.name} as one of three demo people. No password needed.`,
  alternates: { canonical: "/sign-in" },
};

export default async function SignInPage() {
  await connection();
  if (await getCurrentUser()) redirect("/");
  const people = await listPeople();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-12">
      <p className="font-document text-2xl font-semibold text-primary">{site.name}</p>
      <h1 className="mt-8 text-2xl font-semibold">Who are you today?</h1>
      <p className="mt-2 text-muted-foreground">
        These are demo accounts, so there is no password. Switch between them at any time from the menu in the top
        right to see sharing from both sides.
      </p>
      <SignInOptions people={people} />
    </main>
  );
}
