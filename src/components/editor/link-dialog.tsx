import { zodResolver } from "@hookform/resolvers/zod";
import { useEditorState, type Editor } from "@tiptap/react";
import { Link } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { linkSchema, type LinkInput, type LinkOutput } from "@/schemas/document";
import { ToolbarButton } from "./toolbar-button";

export function LinkDialog({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false);
  const isLink = useEditorState({ editor, selector: ({ editor: current }) => current.isActive("link") });
  const { register, handleSubmit, reset, formState } = useForm<LinkInput, unknown, LinkOutput>({
    resolver: zodResolver(linkSchema),
    defaultValues: { href: "" },
  });
  const error = formState.errors.href?.message;

  const show = () => {
    reset({ href: (editor.getAttributes("link").href as string | undefined) ?? "" });
    setOpen(true);
  };

  const apply = handleSubmit(({ href }) => {
    const chain = editor.chain().focus();
    if (editor.state.selection.empty && !isLink) {
      chain.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
    } else {
      if (isLink) chain.extendMarkRange("link");
      chain.setLink({ href }).run();
    }
    setOpen(false);
  });

  const remove = () => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setOpen(false);
  };

  return (
    <>
      <ToolbarButton label="Link" Icon={Link} pressed={isLink} onClick={show} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-sm:top-4 max-sm:translate-y-0 max-sm:p-4"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            editor.commands.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>{isLink ? "Edit link" : "Add a link"}</DialogTitle>
            <DialogDescription>Links the selected text, or inserts the address if nothing is selected.</DialogDescription>
          </DialogHeader>
          <form onSubmit={apply} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="link-href">Web address</Label>
              <Input
                id="link-href"
                {...register("href")}
                placeholder="example.com"
                autoComplete="off"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "link-href-error" : undefined}
              />
              {error && (
                <p id="link-href-error" role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </div>
            <DialogFooter>
              {isLink && (
                <Button type="button" variant="outline" onClick={remove}>
                  Remove link
                </Button>
              )}
              <Button type="submit">Apply</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
