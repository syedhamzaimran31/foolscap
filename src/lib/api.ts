import { NextResponse } from "next/server";
import type { z } from "zod";
import { EXPECTED_USER_HEADER } from "@/constants/session";
import { byteLength, MAX_CONTENT_BYTES } from "./content";
import { AppError } from "./errors";
import { getCurrentUser } from "./auth/dal";

type Context<P> = { params: Promise<P> };

function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== request.headers.get("host")) {
    throw new AppError("forbidden", "This request came from another site.");
  }
}

export function publicRoute<P>(handler: (request: Request, params: P) => Promise<unknown>) {
  return async (request: Request, context: Context<P>) => {
    try {
      assertSameOrigin(request);
      return NextResponse.json((await handler(request, await context.params)) ?? { ok: true });
    } catch (error) {
      if (error instanceof AppError) {
        return NextResponse.json({ code: error.code, message: error.message }, { status: error.status });
      }
      console.error(error);
      return NextResponse.json(
        { code: "server_error", message: "Something went wrong on our side. Please try again." },
        { status: 500 },
      );
    }
  };
}

export function userRoute<P>(handler: (request: Request, userId: string, params: P) => Promise<unknown>) {
  return publicRoute<P>(async (request, params) => {
    const user = await getCurrentUser();
    if (!user) throw new AppError("unauthenticated", "Your session has ended. Sign in again.");
    const expected = request.headers.get(EXPECTED_USER_HEADER);
    if (expected && expected !== user.id) {
      throw new AppError(
        "unauthenticated",
        `You are now signed in as ${user.name} in another tab. Switch back there to save this.`,
      );
    }
    return handler(request, user.id, params);
  });
}

export async function readJson<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
  const text = await request.text();
  if (byteLength(text) > MAX_CONTENT_BYTES * 1.1) throw new AppError("too_large", "This document is too large to save.");
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new AppError("bad_request", "The request was not valid JSON.");
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new AppError("bad_request", "The request was missing something or had an invalid value.");
  return result.data;
}
