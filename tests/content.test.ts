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

test("safe text styles are kept and anything else is dropped", () => {
  const styled = (attrs: object, highlight: string, textAlign: string) =>
    normalizeContent({
      type: "doc",
      content: [
        {
          type: "paragraph",
          attrs: { textAlign },
          content: [
            { type: "text", text: "x", marks: [{ type: "textStyle", attrs }, { type: "highlight", attrs: { color: highlight } }] },
          ],
        },
      ],
    }).content?.[0];
  const good = { color: "#b3261e", fontFamily: "Arial, sans-serif", fontSize: "18pt" };
  expect(styled(good, "#fff2a8", "center")).toMatchObject({
    attrs: { textAlign: "center" },
    content: [{ marks: [{ type: "textStyle", attrs: good }, { type: "highlight", attrs: { color: "#fff2a8" } }] }],
  });
  const bad = styled({ color: "red;position:fixed", fontFamily: "x;y", fontSize: "9999px" }, "url(//evil)", "fixed");
  expect(JSON.stringify(bad)).not.toMatch(/position|x;y|9999|evil|fixed/);
});

test("a mark type that is not text cannot slip past the style checks", () => {
  const marks = [{ type: ["textStyle"], attrs: { color: "red;position:fixed" } }];
  const content = [{ type: "paragraph", content: [{ type: "text", text: "x", marks }] }];
  expect(() => normalizeContent({ type: "doc", content })).toThrow(AppError);
});
