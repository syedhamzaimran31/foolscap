import type { JSONContent } from "@tiptap/core";
import type { Prisma } from "@/generated/prisma/client";
import { MAX_TITLE_LENGTH } from "@/schemas/document";
import type { Access, DocumentDetail, DocumentLists, ShareRole } from "@/types/document";
import { EMPTY_CONTENT, normalizeContent, sameContent } from "./content";
import { db } from "./db";
import { AppError } from "./errors";


const DEFAULT_TITLE = "Untitled document";

const asJson = (content: JSONContent) => content as Prisma.InputJsonValue;

function cleanTitle(title: string) {
  return title.replace(/\s+/g, " ").trim().slice(0, MAX_TITLE_LENGTH) || DEFAULT_TITLE;
}

const canOpen = (userId: string): Prisma.DocumentWhereInput => ({
  OR: [{ ownerId: userId }, { shares: { some: { userId } } }],
});

const canEdit = (userId: string): Prisma.DocumentWhereInput => ({
  OR: [{ ownerId: userId }, { shares: { some: { userId, role: "EDITOR" } } }],
});

function accessOf(doc: { ownerId: string; shares: { userId: string; role: ShareRole }[] }, userId: string): Access {
  if (doc.ownerId === userId) return "OWNER";
  return doc.shares.find((share) => share.userId === userId)?.role ?? "VIEWER";
}

async function requireAccess(userId: string, id: string) {
  const doc = await db().document.findFirst({
    where: { id, ...canOpen(userId) },
    include: { owner: true, shares: { include: { user: true }, orderBy: { createdAt: "asc" } } },
  });
  if (!doc) throw new AppError("not_found", "This document does not exist, or you no longer have access to it.");
  return { ...doc, access: accessOf(doc, userId) };
}

async function requireOwner(userId: string, id: string) {
  const doc = await requireAccess(userId, id);
  if (doc.access !== "OWNER") throw new AppError("forbidden", "Only the owner can do this.");
  return doc;
}

export async function listDocuments(userId: string): Promise<DocumentLists> {
  const rows = await db().document.findMany({
    where: canOpen(userId),
    select: {
      id: true,
      title: true,
      updatedAt: true,
      ownerId: true,
      owner: { select: { name: true } },
      shares: { select: { userId: true, role: true, user: { select: { name: true } } }, orderBy: { createdAt: "asc" } },
    },
    orderBy: { updatedAt: "desc" },
  });
  const documents = rows.map((row) => ({
    id: row.id,
    title: row.title,
    updatedAt: row.updatedAt.toISOString(),
    access: accessOf(row, userId),
    ownerName: row.owner.name,
    sharedWith: row.shares.map((share) => share.user.name),
  }));
  return {
    owned: documents.filter((document) => document.access === "OWNER"),
    shared: documents.filter((document) => document.access !== "OWNER"),
  };
}

export async function getDocument(userId: string, id: string): Promise<DocumentDetail> {
  const { title, content, version, access, owner, shares } = await requireAccess(userId, id);
  return {
    id,
    title,
    content: content as JSONContent,
    version,
    access,
    owner,
    shares: shares.map(({ user, role }) => ({ ...user, role })),
  };
}

export async function createDocument(userId: string, input: { title?: string; content?: unknown } = {}) {
  const content = input.content === undefined ? EMPTY_CONTENT : normalizeContent(input.content);
  return db().document.create({
    data: { ownerId: userId, title: cleanTitle(input.title ?? ""), content: asJson(content) },
    select: { id: true },
  });
}

export async function renameDocument(userId: string, id: string, title: string) {
  const clean = cleanTitle(title);
  const { count } = await db().document.updateMany({
    where: { id, ...canEdit(userId) },
    data: { title: clean },
  });
  if (count === 0) {
    await requireAccess(userId, id);
    throw new AppError("forbidden", "You can view this document but not change it.");
  }
  return { title: clean };
}

export async function saveContent(userId: string, id: string, input: unknown, baseVersion: number) {
  const content = normalizeContent(input);
  const { count } = await db().document.updateMany({
    where: { id, version: baseVersion, ...canEdit(userId) },
    data: { content: asJson(content), version: { increment: 1 } },
  });
  if (count === 1) return { version: baseVersion + 1 };

  const current = await requireAccess(userId, id);
  if (current.access === "VIEWER") {
    throw new AppError("forbidden", "You can view this document but not change it.");
  }
  if (sameContent(current.content, content)) return { version: current.version };
  throw new AppError("conflict", "Someone else saved this document while you were editing.");
}

export async function deleteDocument(userId: string, id: string) {
  await requireOwner(userId, id);
  await db().document.deleteMany({ where: { id, ownerId: userId } });
}

export async function shareDocument(userId: string, id: string, targetUserId: string, role: ShareRole) {
  await requireOwner(userId, id);
  if (targetUserId === userId) throw new AppError("bad_request", "You already own this document.");
  const target = await db().user.findUnique({ where: { id: targetUserId } });
  if (!target) throw new AppError("bad_request", "That person does not have an account.");
  await db().documentShare.upsert({
    where: { documentId_userId: { documentId: id, userId: targetUserId } },
    create: { documentId: id, userId: targetUserId, role },
    update: { role },
  });
}

export async function unshareDocument(userId: string, id: string, targetUserId: string) {
  await requireOwner(userId, id);
  await db().documentShare.deleteMany({ where: { documentId: id, userId: targetUserId } });
}
