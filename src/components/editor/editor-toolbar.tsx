"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { Bold, Italic, List, ListOrdered, Quote, Redo2, Strikethrough, Underline, Undo2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type ToolProps = { label: string; Icon: LucideIcon; pressed?: boolean; disabled?: boolean; onClick: () => void };

function Tool({ label, Icon, pressed, disabled, onClick }: ToolProps) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className="aria-pressed:bg-primary aria-pressed:text-primary-foreground"
    >
      <Icon />
    </Button>
  );
}

const Divider = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-border" />;

export function EditorToolbar({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      strike: current.isActive("strike"),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      blockquote: current.isActive("blockquote"),
      block: ([1, 2, 3] as const).find((level) => current.isActive("heading", { level }))?.toString() ?? "text",
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();

  const setBlock = (value: string) => {
    if (value === "text") run().setParagraph().run();
    else run().setHeading({ level: Number(value) as 1 | 2 | 3 }).run();
  };

  return (
    <div role="toolbar" aria-label="Formatting" className="flex items-center gap-0.5 flex-wrap border-t px-3 py-1.5 sm:px-4">
      <Tool label="Undo" Icon={Undo2} disabled={!state.canUndo} onClick={() => run().undo().run()} />
      <Tool label="Redo" Icon={Redo2} disabled={!state.canRedo} onClick={() => run().redo().run()} />
      <Divider />
      <Select value={state.block} onValueChange={setBlock}>
        <SelectTrigger size="sm" aria-label="Text style" className="w-32 shrink-0 border-transparent shadow-none hover:bg-accent">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" onCloseAutoFocus={(event) => event.preventDefault()}>
          <SelectItem value="text">Normal text</SelectItem>
          <SelectItem value="1">Heading 1</SelectItem>
          <SelectItem value="2">Heading 2</SelectItem>
          <SelectItem value="3">Heading 3</SelectItem>
        </SelectContent>
      </Select>
      <Divider />
      <Tool label="Bold" Icon={Bold} pressed={state.bold} onClick={() => run().toggleBold().run()} />
      <Tool label="Italic" Icon={Italic} pressed={state.italic} onClick={() => run().toggleItalic().run()} />
      <Tool label="Underline" Icon={Underline} pressed={state.underline} onClick={() => run().toggleUnderline().run()} />
      <Tool label="Strikethrough" Icon={Strikethrough} pressed={state.strike} onClick={() => run().toggleStrike().run()} />
      <Divider />
      <Tool label="Bulleted list" Icon={List} pressed={state.bulletList} onClick={() => run().toggleBulletList().run()} />
      <Tool label="Numbered list" Icon={ListOrdered} pressed={state.orderedList} onClick={() => run().toggleOrderedList().run()} />
      <Tool label="Quote" Icon={Quote} pressed={state.blockquote} onClick={() => run().toggleBlockquote().run()} />
    </div>
  );
}
