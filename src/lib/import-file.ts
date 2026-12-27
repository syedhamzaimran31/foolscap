import { Readable } from "node:stream";
import type { JSONContent } from "@tiptap/core";
import JSZip from "jszip";
import mammoth from "mammoth";
import { marked } from "marked";
import { normalizeContent } from "./content";
import { AppError } from "./errors";
import { htmlToContent } from "./html-to-content";
import { IMPORT_EXTENSIONS, MAX_IMPORT_BYTES } from "./import-rules";

function decodeText(bytes: Uint8Array) {
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    if (text.includes("\0")) throw new Error("binary");
    return text.replace(/\r\n?/g, "\n");
  } catch {
    throw new AppError("unsupported_file", "This file is not readable text. Save it as UTF-8 and try again.");
  }
}

const MAX_UNPACKED_BYTES = 10_000_000;

async function assertUnpacksSafely(bytes: Uint8Array) {
  const zip = await JSZip.loadAsync(bytes);
  let total = 0;
  for (const entry of Object.values(zip.files)) {
    for await (const chunk of new Readable().wrap(entry.nodeStream())) {
      total += chunk.length;
      if (total > MAX_UNPACKED_BYTES) {
        throw new AppError("too_large", "This Word file is too large once unpacked. Split it and try again.");
      }
    }
  }
}

async function docxToHtml(bytes: Uint8Array) {
  try {
    await assertUnpacksSafely(bytes);
    const result = await mammoth.convertToHtml(
      { buffer: Buffer.from(bytes) },
      { styleMap: ["u => u"], convertImage: mammoth.images.imgElement(async () => ({ src: "" })) },
    );
    return result.value;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("unsupported_file", "This Word file could not be read. Open it in Word, save it as .docx and try again.");
  }
}

function textToContent(text: string): JSONContent {
  return {
    type: "doc",
    content: text
      .replace(/\n+$/, "")
      .split("\n")
      .map((line) => (line ? { type: "paragraph", content: [{ type: "text", text: line }] } : { type: "paragraph" })),
  };
}

async function convert(extension: string, bytes: Uint8Array) {
  if (extension === ".docx") return htmlToContent(await docxToHtml(bytes));
  const text = decodeText(bytes);
  return extension === ".md" ? htmlToContent(await marked.parse(text, { gfm: true })) : textToContent(text);
}

export async function importFile(name: string, bytes: Uint8Array) {
  const dot = name.lastIndexOf(".");
  const extension = dot === -1 ? "" : name.slice(dot).toLowerCase();
  if (!IMPORT_EXTENSIONS.includes(extension)) {
    throw new AppError("unsupported_file", `Choose a ${IMPORT_EXTENSIONS.join(", ")} file.`);
  }
  if (bytes.byteLength > MAX_IMPORT_BYTES) throw new AppError("too_large", "Choose a file smaller than 1 MB.");
  if (bytes.byteLength === 0) throw new AppError("bad_request", "This file is empty.");

  const content = await convert(extension, bytes);

  return { title: name.slice(0, dot), content: normalizeContent(content) };
}
