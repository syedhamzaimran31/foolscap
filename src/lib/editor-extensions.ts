import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import { Color, FontFamily, FontSize, TextStyle } from "@tiptap/extension-text-style";
import StarterKit from "@tiptap/starter-kit";

export function isSafeHref(href: unknown): href is string {
  return typeof href === "string" && /^(https?:\/\/|mailto:)/i.test(href.trim());
}

const matching = (pattern: RegExp) => (value: unknown) =>
  typeof value === "string" && pattern.test(value) ? value : null;

export const safeStyle = {
  color: matching(/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%/]{5,40}\)|[a-z]{3,20})$/i),
  fontSize: matching(/^\d{1,3}(\.\d{1,4})?(pt|px)$/),
  fontFamily: matching(/^[\w\s"',-]{1,120}$/),
  textAlign: matching(/^(left|center|right|justify)$/),
};

export const editorExtensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: { openOnClick: false, isAllowedUri: (href) => isSafeHref(href) },
  }),
  TextStyle,
  Color,
  FontFamily,
  FontSize,
  Highlight.configure({ multicolor: true }),
  TextAlign.configure({ types: ["heading", "paragraph"] }),
];
