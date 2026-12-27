import { readJson, userRoute } from "@/lib/api";
import { createDocument, listDocuments } from "@/lib/documents";
import { createDocumentSchema } from "@/schemas/document";

export const GET = userRoute((_request, userId) => listDocuments(userId));

export const POST = userRoute(async (request, userId) =>
  createDocument(userId, await readJson(request, createDocumentSchema)),
);
