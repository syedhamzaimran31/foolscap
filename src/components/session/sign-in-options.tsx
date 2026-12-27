"use client";

import { Loader2 } from "lucide-react";
import { useSignIn } from "@/hooks/mutations/use-session-mutations";
import type { Person } from "@/types/document";
import { Avatar } from "./avatar";

export function SignInOptions({ people }: { people: Person[] }) {
  const signIn = useSignIn();
  const busy = signIn.isPending || signIn.isSuccess;
  return (
    <ul className="mt-6 divide-y overflow-hidden rounded-lg border bg-card">
      {people.map((person) => (
        <li key={person.id}>
          <button
            type="button"
            disabled={busy}
            onClick={() => signIn.mutate(person.id)}
            className="flex w-full items-center gap-3 px-4 py-3 text-left outline-none hover:bg-accent focus-visible:bg-accent disabled:opacity-60"
          >
            <Avatar name={person.name} />
            <span className="min-w-0 flex-1">
              <span className="block font-medium">Continue as {person.name}</span>
              <span className="block truncate text-sm text-muted-foreground">{person.email}</span>
            </span>
            {busy && signIn.variables === person.id && <Loader2 className="size-4 animate-spin" aria-label="Signing in" />}
          </button>
        </li>
      ))}
    </ul>
  );
}
