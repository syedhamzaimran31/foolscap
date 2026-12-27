import { getSchema, type JSONContent } from "@tiptap/core";
import { Mark, Node } from "@tiptap/pm/model";
import { editorExtensions, isSafeHref } from "./editor-extensions";
import { AppError } from "./errors";

export const MAX_CONTENT_BYTES = 3_000_000;
export const EMPTY_CONTENT: JSONContent = { type: "doc", content: [{ type: "paragraph" }] };

export const byteLength = (text: string) => new TextEncoder().encode(text).length;

const schema = getSchema(editorExtensions);

function cleanMarks(marks: JSONContent["marks"]) {
  let set: readonly Mark[] = Mark.none;
  for (const mark of marks ?? []) {
    if (mark.type === "link") {
      if (!isSafeHref(mark.attrs?.href)) continue;
      set = schema.marks.link.create({ href: mark.attrs.href }).addToSet(set);
    } else {
      set = Mark.fromJSON(schema, mark).addToSet(set);
    }
  }
  return set.map((mark) => mark.toJSON());
}

function clean(node: JSONContent): JSONContent {
  return {
    ...node,
    ...(node.marks && { marks: cleanMarks(node.marks) }),
    ...(node.content && { content: node.content.map(clean) }),
  };
}

function parse(input: unknown) {
  try {
    const node = Node.fromJSON(schema, clean(input as JSONContent));
    if (node.type !== schema.topNodeType) throw new Error("Root node must be a document");
    node.check();
    return node;
  } catch {
    throw new AppError("bad_request", "This document contains content the editor does not support.");
  }
}

export function normalizeContent(input: unknown): JSONContent {
  const content = parse(input).toJSON() as JSONContent;
  if (byteLength(JSON.stringify(content)) > MAX_CONTENT_BYTES) {
    throw new AppError("too_large", "This document is too large to save.");
  }
  return content;
}

export function sameContent(a: unknown, b: unknown) {
  return parse(a).eq(parse(b));
}
