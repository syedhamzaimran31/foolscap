import JSZip from "jszip";
import { expect, test } from "vitest";
import { importFile } from "@/lib/import-file";

const word = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const relationships = "http://schemas.openxmlformats.org/package/2006/relationships";

async function docx(body: string) {
  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
  );
  zip.file(
    "_rels/.rels",
    `<Relationships xmlns="${relationships}"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
  );
  zip.file("word/document.xml", `<w:document xmlns:w="${word}"><w:body>${body}</w:body></w:document>`);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

test("a Word file keeps its headings, bold, italic and underline", async () => {
  const bytes = await docx(
    `<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Plan</w:t></w:r></w:p>
     <w:p><w:r><w:rPr><w:b/></w:rPr><w:t>bold</w:t></w:r><w:r><w:rPr><w:i/></w:rPr><w:t>italic</w:t></w:r><w:r><w:rPr><w:u w:val="single"/></w:rPr><w:t>under</w:t></w:r></w:p>`,
  );
  const { title, content } = await importFile("Launch.docx", bytes);
  expect(title).toBe("Launch");
  expect(content.content).toMatchObject([
    { type: "heading", attrs: { level: 1 }, content: [{ text: "Plan" }] },
    {
      type: "paragraph",
      content: [
        { text: "bold", marks: [{ type: "bold" }] },
        { text: "italic", marks: [{ type: "italic" }] },
        { text: "under", marks: [{ type: "underline" }] },
      ],
    },
  ]);
});

test("separate paragraphs in a Word table cell stay separate", async () => {
  const cell = "<w:p><w:r><w:t>First</w:t></w:r></w:p><w:p><w:r><w:t>Second</w:t></w:r></w:p>";
  const { content } = await importFile("t.docx", await docx(`<w:tbl><w:tr><w:tc>${cell}</w:tc></w:tr></w:tbl>`));
  expect(content.content).toMatchObject([{ content: [{ text: "First" }, { type: "hardBreak" }, { text: "Second" }] }]);
});

test("a small Word file that unpacks to a huge one is rejected", async () => {
  const bytes = await docx(`<w:p><w:r><w:t>${"a".repeat(11_000_000)}</w:t></w:r></w:p>`);
  expect(bytes.byteLength).toBeLessThan(1_000_000);
  await expect(importFile("bomb.docx", bytes)).rejects.toMatchObject({ code: "too_large" });
});

test("a file that only pretends to be .docx is rejected clearly", async () => {
  const bytes = new TextEncoder().encode("not a zip archive");
  await expect(importFile("fake.docx", bytes)).rejects.toMatchObject({ code: "unsupported_file" });
});
