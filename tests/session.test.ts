import { expect, test } from "vitest";
import { createToken, verifyToken } from "@/lib/session";

const now = 1_700_000_000_000;

test("a signed token is valid until its expiry", () => {
  const token = createToken("maya", now);
  expect(verifyToken(token, now)).toBe("maya");
  expect(verifyToken(token, now + 7 * 86400000)).toBeNull();
});

test("changing the user or signature invalidates a token", () => {
  const token = createToken("maya", now);
  expect(verifyToken(token.replace("maya", "omar"), now)).toBeNull();
  expect(verifyToken(token.slice(0, -1) + (token.endsWith("a") ? "b" : "a"), now)).toBeNull();
});

test.each(["", "missing.parts", "a.b.c.d", "maya.invalid.x", ".."])("rejects malformed token %j", (token) => {
  expect(verifyToken(token, now)).toBeNull();
});
