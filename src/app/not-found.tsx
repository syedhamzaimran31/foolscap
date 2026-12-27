import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Not found", description: "This page is not available." };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center px-5">
      <h1 className="text-2xl font-semibold">You can’t open this</h1>
      <p className="mt-2 text-muted-foreground">
        It does not exist, or it has not been shared with the account you are using. Ask the owner for access, or
        switch accounts.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Go to your documents</Link>
      </Button>
    </main>
  );
}
