import { expect, test } from "vitest";
import { importFile } from "@/lib/import-file";
import { MAX_IMPORT_BYTES } from "@/lib/import-rules";

const paragraph = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });

test("Markdown preserves structure, flattens tables and discards scripts", async () => {
  const file = await importFile("Notes.md", Buffer.from(`## Notes

**Bold**

1. Parent
   - Child

[Link](https://example.com)

| Key | Value |
| --- | --- |
| A | B |

<script>alert(1)</script>`));
  expect(file.title).toBe("Notes");
  expect(file.content.content).toMatchObject([
    { type: "heading", attrs: { level: 2 }, content: [{ text: "Notes" }] },
    { type: "paragraph", content: [{ text: "Bold", marks: [{ type: "bold" }] }] },
    { type: "orderedList", content: [{ type: "listItem", content: [
      paragraph("Parent"),
      { type: "bulletList", content: [{ type: "listItem", content: [paragraph("Child")] }] },
    ] }] },
    { type: "paragraph", content: [{ text: "Link", marks: [{ type: "link", attrs: { href: "https://example.com" } }] }] },
    paragraph("Key | Value"),
    paragraph("A | B"),
  ]);
  expect(JSON.stringify(file.content)).not.toContain("alert");
});

test("plain text keeps literal markup and blank lines", async () => {
  const file = await importFile("Notes.txt", Buffer.from("# not a heading\r\n\r\n<b>"));
  expect(file.content.content).toEqual([paragraph("# not a heading"), { type: "paragraph" }, paragraph("<b>")]);
});

test.each([
  ["unsupported.pdf", Buffer.from("text"), "unsupported_file"],
  ["empty.txt", new Uint8Array(), "bad_request"],
  ["large.md", new Uint8Array(MAX_IMPORT_BYTES + 1), "too_large"],
  ["binary.txt", Uint8Array.of(0xff), "unsupported_file"],
] as const)("rejects %s", async (name, bytes, code) => {
  await expect(importFile(name, bytes)).rejects.toMatchObject({ code });
});
