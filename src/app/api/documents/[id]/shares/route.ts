import { readJson, userRoute } from "@/lib/api";
import { shareDocument, unshareDocument } from "@/lib/documents";
import { shareSchema, unshareSchema } from "@/schemas/document";

type Params = { id: string };

export const PUT = userRoute<Params>(async (request, userId, { id }) => {
  const target = await readJson(request, shareSchema);
  await shareDocument(userId, id, target.userId, target.role);
});

export const DELETE = userRoute<Params>(async (request, userId, { id }) => {
  const target = await readJson(request, unshareSchema);
  await unshareDocument(userId, id, target.userId);
});
