import { afterAll, beforeEach, expect, test } from "vitest";
import { db } from "@/lib/db";
import {
  createDocument, deleteDocument, getDocument, listDocuments, renameDocument,
  saveContent, shareDocument, unshareDocument,
} from "@/lib/documents";

const paragraph = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });
const doc = (text: string) => ({ type: "doc", content: [paragraph(text)] });
let id: string;

beforeEach(async () => {
  if (!process.env.DATABASE_URL?.startsWith("postgresql://postgres:postgres@127.0.0.1:")) {
    throw new Error("Expected the local test database");
  }
  await db().user.deleteMany();
  await db().user.createMany({
    data: ["owner", "editor", "viewer", "other"].map((id) => ({ id, name: id, email: id + "@example.com" })),
  });
  id = (await createDocument("owner", { title: "Draft", content: doc("Original") })).id;
  await shareDocument("owner", id, "editor", "EDITOR");
  await shareDocument("owner", id, "viewer", "VIEWER");
});

afterAll(() => db().$disconnect());

test("an unrelated user cannot discover or change a document", async () => {
  const before = await getDocument("owner", id);
  for (const attempt of [
    () => getDocument("other", id),
    () => saveContent("other", id, doc("Changed"), before.version),
    () => renameDocument("other", id, "Changed"),
    () => shareDocument("other", id, "viewer", "EDITOR"),
    () => deleteDocument("other", id),
  ]) {
    await expect(attempt()).rejects.toMatchObject({ code: "not_found" });
    await expect(getDocument("owner", id)).resolves.toEqual(before);
  }
});

test("editors can edit but only owners manage access and deletion", async () => {
  await saveContent("editor", id, doc("Edited"), 1);
  await renameDocument("editor", id, "New title");
  await expect(shareDocument("editor", id, "other", "EDITOR")).rejects.toMatchObject({ code: "forbidden" });
  await expect(deleteDocument("editor", id)).rejects.toMatchObject({ code: "forbidden" });
  await expect(getDocument("owner", id)).resolves.toMatchObject({
    title: "New title", content: doc("Edited"), version: 2, shares: [{}, {}],
  });
});

test("viewers can only read", async () => {
  const before = await getDocument("viewer", id);
  expect(before.access).toBe("VIEWER");
  await expect(saveContent("viewer", id, doc("Edit"), before.version)).rejects.toMatchObject({ code: "forbidden" });
  await expect(renameDocument("viewer", id, "Edit")).rejects.toMatchObject({ code: "forbidden" });
  await expect(getDocument("viewer", id)).resolves.toEqual(before);
});

test("revocation blocks the next save", async () => {
  const before = await getDocument("editor", id);
  await unshareDocument("owner", id, "editor");
  await expect(saveContent("editor", id, doc("Edit"), before.version)).rejects.toMatchObject({ code: "not_found" });
  await expect(getDocument("owner", id)).resolves.toMatchObject({ content: before.content, version: before.version });
});

test("concurrent saves have one winner and one conflict", async () => {
  const changes = [doc("A"), doc("B")];
  const results = await Promise.allSettled([
    saveContent("owner", id, changes[0], 1),
    saveContent("editor", id, changes[1], 1),
  ]);
  const winner = results.findIndex((r) => r.status === "fulfilled");
  expect(results[winner]).toEqual({ status: "fulfilled", value: { version: 2 } });
  expect(results[1 - winner]).toMatchObject({ status: "rejected", reason: { code: "conflict" } });
  await expect(getDocument("owner", id)).resolves.toMatchObject({ version: 2, content: changes[winner] });
});

test("retrying the same change with an old version is idempotent", async () => {
  await saveContent("owner", id, doc("Edit"), 1);
  await expect(saveContent("owner", id, doc("Edit"), 1)).resolves.toEqual({ version: 2 });
  await expect(getDocument("owner", id)).resolves.toMatchObject({ version: 2, content: doc("Edit") });
});

test("formatting survives reopening", async () => {
  const formatted = {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Heading" }] },
      { type: "paragraph", content: ["bold", "italic", "underline"].map((type) => ({
        type: "text", text: type, marks: [{ type }],
      })) },
      ...["bulletList", "orderedList"].map((type) => ({
        type, content: [{ type: "listItem", content: [paragraph("Item")] }],
      })),
    ],
  };
  await saveContent("owner", id, formatted, 1);
  expect((await getDocument("editor", id)).content).toMatchObject(formatted);
});

test("owned, shared and inaccessible documents stay separate", async () => {
  const own = await createDocument("editor");
  await createDocument("other");
  const { owned, shared } = await listDocuments("editor");
  expect(owned).toMatchObject([own]);
  expect(shared).toMatchObject([{ id, access: "EDITOR", ownerName: "owner" }]);
});
