import { readJson, userRoute } from "@/lib/api";
import { deleteDocument, getDocument, renameDocument, saveContent } from "@/lib/documents";
import { updateDocumentSchema } from "@/schemas/document";

type Params = { id: string };

export const GET = userRoute<Params>((_request, userId, { id }) => getDocument(userId, id));

export const PATCH = userRoute<Params>(async (request, userId, { id }) => {
  const change = await readJson(request, updateDocumentSchema);
  return "title" in change
    ? renameDocument(userId, id, change.title)
    : saveContent(userId, id, change.content, change.version);
});

export const DELETE = userRoute<Params>((_request, userId, { id }) => deleteDocument(userId, id));
