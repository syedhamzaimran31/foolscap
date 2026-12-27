import { userRoute } from "@/lib/api";
import { createDocument } from "@/lib/documents";
import { AppError } from "@/lib/errors";
import { importFile } from "@/lib/import-file";
import { MAX_IMPORT_BYTES } from "@/lib/import-rules";

export const POST = userRoute(async (request, userId) => {
  if (Number(request.headers.get("content-length")) > MAX_IMPORT_BYTES + 10_000) {
    throw new AppError("too_large", "Choose a file smaller than 1 MB.");
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) throw new AppError("bad_request", "Choose a file to import.");
  return createDocument(userId, await importFile(file.name, new Uint8Array(await file.arrayBuffer())));
});
