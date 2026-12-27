import type { JSONContent } from "@tiptap/core";
import { HTMLElement, NodeType, parse, type Node } from "node-html-parser";
import { isSafeHref } from "./editor-extensions";


type Marks = NonNullable<JSONContent["marks"]>;

const MARK_BY_TAG: Record<string, string> = {
  strong: "bold",
  b: "bold",
  em: "italic",
  i: "italic",
  u: "underline",
  s: "strike",
  del: "strike",
};
const SKIPPED = new Set(["script", "style", "head", "title", "template", "img"]);
const CONTAINERS = new Set(["p", "div", "section", "article", "table", "thead", "tbody", "html", "body"]);

const tagOf = (node: Node) => (node instanceof HTMLElement ? (node.rawTagName ?? "").toLowerCase() : "");

function inline(node: Node, marks: Marks): JSONContent[] {
  if (node.nodeType === NodeType.TEXT_NODE) {
    const text = node.text.replace(/[ \t\r\n]+/g, " ");
    return text ? [{ type: "text", text, ...(marks.length && { marks }) }] : [];
  }
  if (!(node instanceof HTMLElement)) return [];
  const tag = tagOf(node);
  if (SKIPPED.has(tag)) return [];
  if (tag === "br") return [{ type: "hardBreak" }];

  let next = marks;
  if (tag === "code") next = [{ type: "code" }];
  else if (tag === "a" && isSafeHref(node.getAttribute("href"))) {
    next = [...marks, { type: "link", attrs: { href: node.getAttribute("href") } }];
  } else if (MARK_BY_TAG[tag]) next = [...marks, { type: MARK_BY_TAG[tag] }];
  return node.childNodes.flatMap((child) => inline(child, next));
}

function trimEdges(nodes: JSONContent[]) {
  const result = nodes.map((node) => ({ ...node }));
  if (result[0]?.text) result[0].text = result[0].text.trimStart();
  const last = result.at(-1);
  if (last?.text) last.text = last.text.trimEnd();
  return result.filter((node) => node.type !== "text" || node.text);
}

function textBlock(type: string, nodes: JSONContent[], attrs?: JSONContent["attrs"]): JSONContent {
  const content = trimEdges(nodes);
  return { type, ...(attrs && { attrs }), ...(content.length && { content }) };
}

function listItem(node: HTMLElement): JSONContent {
  const content = blocks(node.childNodes);
  if (content[0]?.type !== "paragraph") content.unshift({ type: "paragraph" });
  return { type: "listItem", content };
}

function flatten(nodes: JSONContent[]): JSONContent[] {
  return nodes.flatMap((node, index) => {
    const content = node.content ?? [];
    const isTextBlock = content.every((child) => child.type === "text" || child.type === "hardBreak");
    return [...(index ? [{ type: "hardBreak" }] : []), ...(isTextBlock ? content : flatten(content))];
  });
}

function block(node: HTMLElement, tag: string): JSONContent[] | null {
  if (/^h[1-6]$/.test(tag)) {
    const level = Math.min(Number(tag[1]), 3);
    return [textBlock("heading", node.childNodes.flatMap((child) => inline(child, [])), { level })];
  }
  if (tag === "ul" || tag === "ol") {
    const items = node.childNodes.filter((child) => tagOf(child) === "li").map((li) => listItem(li as HTMLElement));
    if (!items.length) return [];
    const start = Number.parseInt(node.getAttribute("start") ?? "1", 10) || 1;
    return [tag === "ul" ? { type: "bulletList", content: items } : { type: "orderedList", attrs: { start }, content: items }];
  }
  if (tag === "blockquote") {
    const content = blocks(node.childNodes);
    return content.length ? [{ type: "blockquote", content }] : [];
  }
  if (tag === "pre") {
    const text = node.text.replace(/\n$/, "");
    return [{ type: "codeBlock", ...(text && { content: [{ type: "text", text }] }) }];
  }
  if (tag === "hr") return [{ type: "horizontalRule" }];
  if (tag === "tr") {
    const cells = node.childNodes.filter((child) => /^t[dh]$/.test(tagOf(child)));
    const separator: JSONContent = { type: "text", text: " | " };
    return [
      textBlock("paragraph", cells.flatMap((cell, i) => [...(i ? [separator] : []), ...flatten(blocks(cell.childNodes))])),
    ];
  }
  if (CONTAINERS.has(tag)) return blocks(node.childNodes);
  return null;
}

function blocks(nodes: Node[]): JSONContent[] {
  const result: JSONContent[] = [];
  let run: JSONContent[] = [];
  const flush = () => {
    const paragraph = textBlock("paragraph", run);
    if (paragraph.content) result.push(paragraph);
    run = [];
  };
  for (const node of nodes) {
    const mapped = node instanceof HTMLElement ? block(node, tagOf(node)) : null;
    if (mapped) {
      flush();
      result.push(...mapped);
    } else {
      run.push(...inline(node, []));
    }
  }
  flush();
  return result;
}

export function htmlToContent(html: string): JSONContent {
  const root = parse(html, { blockTextElements: { script: true, style: true } });
  const content = blocks(root.childNodes);
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}
