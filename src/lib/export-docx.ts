import type { JSONContent } from "@tiptap/core";
import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  LevelFormat,
  Packer,
  Paragraph,
  ShadingType,
  TextRun,
  type ILevelsOptions,
  type IParagraphOptions,
} from "docx";

const BODY_FONT = "Georgia";
const INDENT = 720;
const HEADINGS = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3];
const HEADING_SIZES = [48, 36, 28];
const ALIGNMENTS = {
  left: AlignmentType.LEFT,
  center: AlignmentType.CENTER,
  right: AlignmentType.RIGHT,
  justify: AlignmentType.JUSTIFIED,
};

type Context = Pick<IParagraphOptions, "indent" | "border"> & { depth: number };
type NumberedList = { reference: string; levels: ILevelsOptions[] };

function resolveColor(color: string) {
  if (typeof document === "undefined") return color;
  const canvas = document.createElement("canvas").getContext("2d");
  if (!canvas) return color;
  canvas.fillStyle = color;
  return canvas.fillStyle;
}

function toHex(value: unknown) {
  if (typeof value !== "string") return undefined;
  const color = resolveColor(value);
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color)?.[1];
  if (hex) return hex.length === 3 ? [...hex].map((digit) => digit + digit).join("") : hex;
  const parts = /^rgba?\((\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/.exec(color)?.slice(1, 4);
  return parts?.map((part) => Math.min(Number(part), 255).toString(16).padStart(2, "0")).join("");
}

function toHalfPoints(size: unknown) {
  if (typeof size !== "string") return undefined;
  const value = Number.parseFloat(size);
  return Math.round(value * (size.endsWith("px") ? 1.5 : 2)) || undefined;
}

function run(node: JSONContent) {
  if (node.type === "hardBreak") return new TextRun({ break: 1 });
  const marks = new Map(node.marks?.map((mark) => [mark.type, mark.attrs ?? {}]));
  const style = marks.get("textStyle");
  const fill = marks.has("highlight") ? (toHex(marks.get("highlight")?.color) ?? "fff2a8") : undefined;
  const isLink = marks.has("link");
  const text = new TextRun({
    text: node.text ?? "",
    bold: marks.has("bold") || undefined,
    italics: marks.has("italic") || undefined,
    strike: marks.has("strike") || undefined,
    underline: marks.has("underline") || isLink ? {} : undefined,
    color: toHex(style?.color) ?? (isLink ? "14574a" : undefined),
    size: toHalfPoints(style?.fontSize),
    font: marks.has("code") ? "Courier New" : style?.fontFamily?.split(",")[0].replace(/["']/g, "").trim(),
    shading: fill ? { type: ShadingType.CLEAR, fill } : undefined,
  });
  return isLink ? new ExternalHyperlink({ link: marks.get("link")?.href, children: [text] }) : text;
}

function textOptions(node: JSONContent): IParagraphOptions {
  return {
    children: node.content?.map(run) ?? [],
    alignment: ALIGNMENTS[node.attrs?.textAlign as keyof typeof ALIGNMENTS],
  };
}

function convert(content: JSONContent[]) {
  const numberedLists: NumberedList[] = [];

  const list = (node: JSONContent, context: Context): Paragraph[] => {
    const level = Math.min(context.depth, 8);
    const reference = `list-${numberedLists.length}`;
    const isNumbered = node.type === "orderedList";
    if (isNumbered) {
      numberedLists.push({
        reference,
        levels: [
          {
            level,
            format: LevelFormat.DECIMAL,
            text: `%${level + 1}.`,
            start: Number(node.attrs?.start ?? 1),
            style: { paragraph: { indent: { left: INDENT * (level + 1), hanging: 360 } } },
          },
        ],
      });
    }
    const marker = isNumbered ? { numbering: { reference, level } } : { bullet: { level } };
    const inside: Context = { depth: context.depth + 1, indent: { left: INDENT * (level + 1) } };
    return (node.content ?? []).flatMap(({ content: [first, ...rest] = [] }) => [
      new Paragraph({ ...textOptions(first ?? {}), ...marker, spacing: { after: 60 } }),
      ...blocks(rest, inside),
    ]);
  };

  const blocks = (nodes: JSONContent[], context: Context): Paragraph[] =>
    nodes.flatMap((node) => {
      const { indent, border } = context;
      switch (node.type) {
        case "heading": {
          const index = Number(node.attrs?.level) - 1;
          return new Paragraph({ ...textOptions(node), heading: HEADINGS[index], indent, border });
        }
        case "bulletList":
        case "orderedList":
          return list(node, context);
        case "blockquote":
          return blocks(node.content ?? [], {
            depth: context.depth,
            indent: { left: INDENT * (context.depth + 1) },
            border: { left: { style: BorderStyle.SINGLE, size: 12, color: "bcc9c2", space: 12 } },
          });
        case "codeBlock": {
          const lines = (node.content?.[0]?.text ?? "").split("\n");
          return new Paragraph({
            indent,
            shading: { type: ShadingType.CLEAR, fill: "e9eeeb" },
            children: lines.map((text, line) => new TextRun({ text, font: "Courier New", break: line ? 1 : undefined })),
          });
        }
        case "horizontalRule":
          return new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "bcc9c2", space: 1 } } });
        default:
          return new Paragraph({ ...textOptions(node), indent, border, spacing: { after: 160 } });
      }
    });

  return { children: blocks(content, { depth: 0 }), numberedLists };
}

function buildDocument(title: string, content: JSONContent) {
  const { children, numberedLists } = convert(content.content ?? []);
  const heading = (index: number) => ({
    run: { font: BODY_FONT, size: HEADING_SIZES[index], bold: true, color: "17211d" },
    paragraph: { spacing: { before: 240, after: 120 } },
  });
  return new Document({
    title,
    creator: "Foolscap",
    numbering: { config: numberedLists },
    styles: {
      default: {
        document: { run: { font: BODY_FONT, size: 24 } },
        heading1: heading(0),
        heading2: heading(1),
        heading3: heading(2),
      },
    },
    sections: [{ children }],
  });
}

export const toDocxBlob = (title: string, content: JSONContent) => Packer.toBlob(buildDocument(title, content));

export const toDocxBuffer = (title: string, content: JSONContent) => Packer.toBuffer(buildDocument(title, content));
