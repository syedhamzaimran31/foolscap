"use client";

import { useEffect } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSignIn, useSignOut } from "@/hooks/mutations/use-session-mutations";
import { useSessionStore } from "@/stores/session-store";
import type { Person } from "@/types/document";
import { Avatar } from "./avatar";

type Props = { user: Person; people: Person[]; beforeLeave?: () => Promise<boolean> };

export function UserMenu({ user, people, beforeLeave }: Props) {
  const signIn = useSignIn();
  const signOut = useSignOut();
  const setUserId = useSessionStore((state) => state.setUserId);

  useEffect(() => setUserId(user.id), [setUserId, user.id]);

  const leave = async (action: () => void) => {
    if (!beforeLeave || (await beforeLeave())) action();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label={`Signed in as ${user.name}. Switch account`}
      >
        <span className="hidden text-sm font-medium md:inline">{user.name}</span>
        <Avatar name={user.name} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          {user.name}
          <span className="block text-xs font-normal text-muted-foreground">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {people
          .filter((person) => person.id !== user.id)
          .map((person) => (
            <DropdownMenuItem key={person.id} onSelect={() => void leave(() => signIn.mutate(person.id))}>
              Switch to {person.name}
            </DropdownMenuItem>
          ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void leave(() => signOut.mutate())}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
