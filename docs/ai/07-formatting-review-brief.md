# Review brief: formatting tools and downloads

Read-only. Do not write files. Do not read `.env`. Review only the uncommitted changes (`git diff HEAD` and untracked files): fonts, sizes, colours, highlight, alignment, links, list indent, clear formatting, Word download and PDF through the browser's print window.

Report real defects only, at most 5, most serious first: file and line, how to trigger it, smallest fix, MUST FIX or OPTIONAL. Check in particular:
1. `src/lib/content.ts`: can a crafted save inject CSS or lose legitimate formatting? Do documents saved before this change still open and save?
2. `src/lib/export-docx.ts`: nested lists, numbered list restarts, quotes inside lists, images of text such as emoji and right-to-left text, anything Word would refuse to open.
3. `src/components/editor/*`: does a toolbar control lose the selection or fail on a phone?
End with `READY` or `NOT READY`.
