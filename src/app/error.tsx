"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center px-5">
      <h1 className="text-2xl font-semibold">This page could not load</h1>
      <p className="mt-2 text-muted-foreground">The problem is on our side. Your saved documents are not affected.</p>
      <Button className="mt-6" onClick={() => window.location.reload()}>
        Try again
      </Button>
    </main>
  );
}
