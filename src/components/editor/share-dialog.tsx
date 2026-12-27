"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserPlus } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Avatar } from "@/components/session/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useShareDocument, useUnshareDocument } from "@/hooks/mutations/use-document-mutations";
import { shareSchema, type ShareInput } from "@/schemas/document";
import type { DocumentDetail, Person, ShareRole } from "@/types/document";

type RoleSelectProps = { id?: string; label?: string; value: ShareRole; disabled?: boolean; onChange: (role: ShareRole) => void };

function RoleSelect({ id, label, value, disabled, onChange }: RoleSelectProps) {
  return (
    <Select value={value} disabled={disabled} onValueChange={(role) => onChange(role as ShareRole)}>
      <SelectTrigger id={id} aria-label={label} className="w-28 shrink-0">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectItem value="EDITOR">Can edit</SelectItem>
        <SelectItem value="VIEWER">Can view</SelectItem>
      </SelectContent>
    </Select>
  );
}

function AddPersonForm({ documentId, available }: { documentId: string; available: Person[] }) {
  const share = useShareDocument(documentId);
  const { control, handleSubmit, reset, formState } = useForm<ShareInput>({
    resolver: zodResolver(shareSchema),
    defaultValues: { userId: "", role: "EDITOR" },
  });
  const error = formState.errors.userId?.message;

  if (available.length === 0) {
    return <p className="text-sm text-muted-foreground">Everyone in this workspace already has access.</p>;
  }

  return (
    <form onSubmit={handleSubmit((input) => share.mutate(input, { onSuccess: () => reset() }))} className="space-y-3">
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex min-w-40 flex-1 flex-col gap-1.5">
          <Label htmlFor="share-person">Person</Label>
          <Controller
            control={control}
            name="userId"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="share-person"
                  ref={field.ref}
                  className="w-full"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "share-person-error" : undefined}
                >
                  <SelectValue placeholder="Choose a person" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {available.map((person) => (
                    <SelectItem key={person.id} value={person.id}>
                      {person.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="share-role">Access</Label>
          <Controller
            control={control}
            name="role"
            render={({ field }) => <RoleSelect id="share-role" value={field.value} onChange={field.onChange} />}
          />
        </div>
        <Button type="submit" disabled={share.isPending}>
          {share.isPending && <Loader2 className="animate-spin" />}
          Share
        </Button>
      </div>
      {error && (
        <p id="share-person-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}

export function ShareDialog({ document, people }: { document: DocumentDetail; people: Person[] }) {
  const share = useShareDocument(document.id);
  const unshare = useUnshareDocument(document.id);
  const busy = share.isPending || unshare.isPending;
  const taken = new Set([document.owner.id, ...document.shares.map((person) => person.id)]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm">
          <UserPlus />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share this document</DialogTitle>
          <DialogDescription>People you add will find it under “Shared with you”.</DialogDescription>
        </DialogHeader>
        <AddPersonForm documentId={document.id} available={people.filter((person) => !taken.has(person.id))} />
        <div>
          <h3 className="text-sm font-semibold">People with access</h3>
          <ul className="mt-2 divide-y">
            <li className="flex items-center gap-3 py-2.5">
              <Avatar name={document.owner.name} />
              <span className="flex-1 truncate">{document.owner.name} (you)</span>
              <span className="text-sm text-muted-foreground">Owner</span>
            </li>
            {document.shares.map((person) => (
              <li key={person.id} className="flex flex-wrap items-center gap-2 py-2.5">
                <Avatar name={person.name} className="bg-shared text-shared-foreground" />
                <span className="ml-1 min-w-24 flex-1 truncate">{person.name}</span>
                <RoleSelect
                  label={`Access for ${person.name}`}
                  value={person.role}
                  disabled={busy}
                  onChange={(role) => share.mutate({ userId: person.id, role })}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto"
                  disabled={busy}
                  aria-label={`Remove ${person.name}`}
                  onClick={() => unshare.mutate(person.id)}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}
