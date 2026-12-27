import type { JSONContent } from "@tiptap/core";

export type ShareRole = "VIEWER" | "EDITOR";
export type Access = "OWNER" | ShareRole;

export type Person = { id: string; name: string; email: string };

export type DocumentSummary = {
  id: string;
  title: string;
  updatedAt: string;
  access: Access;
  ownerName: string;
  sharedWith: string[];
};

export type DocumentLists = { owned: DocumentSummary[]; shared: DocumentSummary[] };

export type DocumentDetail = {
  id: string;
  title: string;
  content: JSONContent;
  version: number;
  access: Access;
  owner: Person;
  shares: (Person & { role: ShareRole })[];
};
