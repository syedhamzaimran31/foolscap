import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { SESSION_COOKIE, verifyToken } from "@/lib/session";

export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const userId = token ? verifyToken(token) : null;
  return userId ? db().user.findUnique({ where: { id: userId } }) : null;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  return user;
}

export const listPeople = cache(() => db().user.findMany({ orderBy: { name: "asc" } }));
