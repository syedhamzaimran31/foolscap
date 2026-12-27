"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Baseline,
  Bold,
  Highlighter,
  IndentDecrease,
  IndentIncrease,
  Italic,
  List,
  ListOrdered,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";
import { FONT_SIZES, FONTS, HIGHLIGHTS, TEXT_COLORS } from "@/constants/formatting";
import { ColorMenu } from "./color-menu";
import { LinkDialog } from "./link-dialog";
import { ToolbarButton, ToolbarDivider } from "./toolbar-button";
import { ToolbarSelect } from "./toolbar-select";

const DEFAULT = "default";
const styles = [
  { label: "Normal text", value: "text" },
  { label: "Heading 1", value: "1" },
  { label: "Heading 2", value: "2" },
  { label: "Heading 3", value: "3" },
];
const fonts = [
  { label: "Default font", value: DEFAULT },
  ...FONTS.map((font) => ({ ...font, fontFamily: font.value })),
];
const sizes = [
  { label: "Auto size", value: DEFAULT },
  ...FONT_SIZES.map((size) => ({ label: size.replace("pt", ""), value: size })),
];
const alignments = [
  { label: "Align left", value: "left", Icon: AlignLeft },
  { label: "Align centre", value: "center", Icon: AlignCenter },
  { label: "Align right", value: "right", Icon: AlignRight },
  { label: "Justify", value: "justify", Icon: AlignJustify },
];

function selectedStyle(editor: Editor, name: "fontFamily" | "fontSize") {
  const { empty, from, to } = editor.state.selection;
  if (empty) return (editor.getAttributes("textStyle")[name] as string | null) ?? DEFAULT;
  const values = new Set<string>();
  editor.state.doc.nodesBetween(from, to, (node) => {
    if (node.isText) values.add(node.marks.find((mark) => mark.type.name === "textStyle")?.attrs[name] ?? DEFAULT);
  });
  if (values.size > 1) return "";
  return [...values][0] ?? DEFAULT;
}

export function EditorToolbar({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const text = current.getAttributes("textStyle") as { color?: string };
      return {
        bold: current.isActive("bold"),
        italic: current.isActive("italic"),
        underline: current.isActive("underline"),
        strike: current.isActive("strike"),
        bulletList: current.isActive("bulletList"),
        orderedList: current.isActive("orderedList"),
        blockquote: current.isActive("blockquote"),
        block: ([1, 2, 3] as const).find((level) => current.isActive("heading", { level }))?.toString() ?? "text",
        align: alignments.find(({ value }) => current.isActive({ textAlign: value }))?.value ?? "left",
        color: text.color,
        fontFamily: selectedStyle(current, "fontFamily"),
        fontSize: selectedStyle(current, "fontSize"),
        highlight: current.getAttributes("highlight").color as string | undefined,
        canIndent: current.can().sinkListItem("listItem"),
        canOutdent: current.can().liftListItem("listItem"),
        canUndo: current.can().undo(),
        canRedo: current.can().redo(),
      };
    },
  });
  const run = () => editor.chain().focus();

  const setBlock = (value: string) => {
    if (value === "text") run().setParagraph().run();
    else run().setHeading({ level: Number(value) as 1 | 2 | 3 }).run();
  };
  const setFont = (value: string) =>
    value === DEFAULT ? run().unsetFontFamily().run() : run().setFontFamily(value).run();
  const setSize = (value: string) => (value === DEFAULT ? run().unsetFontSize().run() : run().setFontSize(value).run());
  const setColor = (color: string | null) => (color ? run().setColor(color).run() : run().unsetColor().run());
  const setHighlight = (color: string | null) =>
    color ? run().setHighlight({ color }).run() : run().unsetHighlight().run();

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex items-center gap-0.5 overflow-x-auto border-t px-3 py-1.5 [scrollbar-width:thin] sm:flex-wrap sm:px-4"
    >
      <ToolbarButton label="Undo" Icon={Undo2} disabled={!state.canUndo} onClick={() => run().undo().run()} />
      <ToolbarButton label="Redo" Icon={Redo2} disabled={!state.canRedo} onClick={() => run().redo().run()} />
      <ToolbarDivider />
      <ToolbarButton label="Bold" Icon={Bold} pressed={state.bold} onClick={() => run().toggleBold().run()} />
      <ToolbarButton label="Italic" Icon={Italic} pressed={state.italic} onClick={() => run().toggleItalic().run()} />
      <ToolbarButton label="Underline" Icon={Underline} pressed={state.underline} onClick={() => run().toggleUnderline().run()} />
      <ToolbarButton label="Strikethrough" Icon={Strikethrough} pressed={state.strike} onClick={() => run().toggleStrike().run()} />
      <ToolbarDivider />
      <ToolbarButton label="Bulleted list" Icon={List} pressed={state.bulletList} onClick={() => run().toggleBulletList().run()} />
      <ToolbarButton label="Numbered list" Icon={ListOrdered} pressed={state.orderedList} onClick={() => run().toggleOrderedList().run()} />
      <ToolbarButton label="Decrease list indent" Icon={IndentDecrease} disabled={!state.canOutdent} onClick={() => run().liftListItem("listItem").run()} />
      <ToolbarButton label="Increase list indent" Icon={IndentIncrease} disabled={!state.canIndent} onClick={() => run().sinkListItem("listItem").run()} />
      <ToolbarDivider />
      <ToolbarSelect label="Text style" value={state.block} options={styles} className="w-32" onChange={setBlock} />
      <ToolbarSelect label="Font" value={state.fontFamily} options={fonts} className="w-36" onChange={setFont} />
      <ToolbarSelect label="Size" value={state.fontSize} options={sizes} className="w-28" onChange={setSize} />
      <ColorMenu label="Text colour" Icon={Baseline} colors={TEXT_COLORS} current={state.color} resetLabel="Default colour" onChange={setColor} />
      <ColorMenu label="Highlight" Icon={Highlighter} colors={HIGHLIGHTS} current={state.highlight ?? "transparent"} resetLabel="No highlight" onChange={setHighlight} />
      <LinkDialog editor={editor} />
      <ToolbarDivider />
      {alignments.map(({ label, value, Icon }) => (
        <ToolbarButton key={value} label={label} Icon={Icon} pressed={state.align === value} onClick={() => run().setTextAlign(value).run()} />
      ))}
      <ToolbarDivider />
      <ToolbarButton label="Quote" Icon={Quote} pressed={state.blockquote} onClick={() => run().toggleBlockquote().run()} />
      <ToolbarButton label="Clear formatting" Icon={RemoveFormatting} onClick={() => run().unsetAllMarks().unsetTextAlign().run()} />
    </div>
  );
}
