import { publicRoute, readJson } from "@/lib/api";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { endSession, startSession } from "@/lib/session";
import { signInSchema } from "@/schemas/session";

export const POST = publicRoute(async (request) => {
  const { userId } = await readJson(request, signInSchema);
  const user = await db().user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError("bad_request", "That demo account does not exist.");
  await startSession(user.id);
});

export const DELETE = publicRoute(async () => {
  await endSession();
});
