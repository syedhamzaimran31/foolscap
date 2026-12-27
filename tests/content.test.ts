import { expect, test } from "vitest";
import { normalizeContent } from "@/lib/content";
import { AppError } from "@/lib/errors";

function markedText(type: string, attrs = {}) {
  const text = { type: "text", text: "Click", marks: [{ type, attrs }] };
  return { type: "doc", content: [{ type: "paragraph", content: [text] }] };
}

test("unknown nodes and marks are rejected", () => {
  expect(() => normalizeContent({ type: "doc", content: [{ type: "unknown" }] })).toThrow(AppError);
  expect(() => normalizeContent(markedText("unknown"))).toThrow(AppError);
});

test("unsafe links lose their mark but retain their text", () => {
  const result = normalizeContent(markedText("link", { href: "javascript:alert(1)" }));
  expect(result.content?.[0].content).toEqual([{ type: "text", text: "Click" }]);
});

test("only href can be supplied by the caller", () => {
  const href = "https://example.com";
  const clean = normalizeContent(markedText("link", { href }));
  expect(clean).toMatchObject(markedText("link", { href }));
  expect(normalizeContent(markedText("link", { href, class: "bad", target: "_self", onclick: "bad" }))).toEqual(clean);
});

test("deeply nested invalid input yields an application error", () => {
  let node: unknown = { type: "unknown" };
  for (let i = 0; i < 20000; i++) node = { type: "blockquote", content: [node] };
  expect(() => normalizeContent({ type: "doc", content: [node] })).toThrow(AppError);
});
