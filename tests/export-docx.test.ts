import JSZip from "jszip";
import { expect, test } from "vitest";
import { normalizeContent } from "@/lib/content";
import { toDocxBuffer } from "@/lib/export-docx";
import { importFile } from "@/lib/import-file";

const text = (value: string, ...marks: { type: string; attrs?: object }[]) => ({ type: "text", text: value, ...(marks.length && { marks }) });
const paragraph = (...content: object[]) => ({ type: "paragraph", content });
const item = (...content: object[]) => ({ type: "listItem", content });

test("a Word download opens again with its structure and formatting", async () => {
  const content = normalizeContent({
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 2 }, content: [text("Plan")] },
      paragraph(
        text("bold", { type: "bold" }),
        text("under", { type: "underline" }),
        text("site", { type: "link", attrs: { href: "https://example.com" } }),
      ),
      { type: "bulletList", content: [item(paragraph(text("One")), { type: "bulletList", content: [item(paragraph(text("Nested")))] })] },
      { type: "orderedList", content: [item(paragraph(text("First"))), item(paragraph(text("Second")))] },
    ],
  });
  const { content: reopened } = await importFile("Plan.docx", await toDocxBuffer("Plan", content));
  expect(reopened.content).toMatchObject([
    { type: "heading", attrs: { level: 2 }, content: [{ text: "Plan" }] },
    { content: [{ text: "bold", marks: [{ type: "bold" }] }, { text: "under", marks: [{ type: "underline" }] }, { text: "site" }] },
    { type: "bulletList", content: [{ content: [{ type: "paragraph" }, { type: "bulletList" }] }] },
    { type: "orderedList", content: [{ type: "listItem" }, { type: "listItem" }] },
  ]);
  expect(JSON.stringify(reopened)).toContain("https://example.com");
});

test("a Word download carries font, size, colour, highlight and alignment", async () => {
  const styled = text(
    "styled",
    { type: "textStyle", attrs: { fontFamily: "Arial, sans-serif", fontSize: "18pt", color: "rgb(179, 38, 30)" } },
    { type: "highlight", attrs: { color: "#fff2a8" } },
  );
  const buffer = await toDocxBuffer("Styled", {
    type: "doc",
    content: [{ type: "paragraph", attrs: { textAlign: "center" }, content: [styled] }],
  });
  const xml = await (await JSZip.loadAsync(buffer)).file("word/document.xml")!.async("string");
  for (const part of ['w:ascii="Arial"', 'w:sz w:val="36"', "b3261e", "fff2a8", 'w:jc w:val="center"']) {
    expect(xml.toLowerCase()).toContain(part.toLowerCase());
  }
});
