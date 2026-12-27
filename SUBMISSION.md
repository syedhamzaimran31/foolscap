# Submission

**Live app:** https://foolscap-pi.vercel.app

**Code on GitHub:** https://github.com/syedhamzaimran31/foolscap

**Video:** see [VIDEO_URL.txt](VIDEO_URL.txt)

**Accounts:** no passwords. Choose Maya Chen, Omar Haddad or Priya Nair on the first screen, and switch from the menu in the top right. The [README](README.md) has a two-minute sharing walkthrough.

## What is included

| Item | Where |
|---|---|
| Source code | `src`, `prisma`, `scripts`, `tests` |
| Setup and run instructions | `README.md` |
| Architecture note | `ARCHITECTURE.md` |
| AI workflow note | `AI_WORKFLOW.md` |
| Briefs given to the second AI model | `docs/ai` |
| Video link | `VIDEO_URL.txt` |

`node_modules`, build output and secrets are left out. `npm install` and `npm run dev:local` are enough to run it.

## What works

- Create, rename, edit, autosave, reopen and delete documents
- Bold, italic, underline, strikethrough, three heading levels, bulleted and numbered lists with indenting, quotes, undo and redo
- Font, text size, colour, highlight, alignment and links
- Download as Word, or as PDF through the browser's print window
- Import .txt, .md and .docx files up to 1 MB as new documents
- Share with another person as editor or viewer, change their access, or remove it
- Separate lists for documents you own and documents shared with you
- A warning when someone else saved first, with a way to keep your text

## Optional extras

- Role-based sharing: can edit or can view
- Export to PDF and Word

## Left out on purpose, or incomplete

- Edits by two people are not merged live. The second person to save is warned instead.
- Sign-in is a choice of demo people, not real authentication.
- Imports leave out images, fonts and colours, and turn each table row into a line of text.
- There is no version history or commenting.

## Next 2 to 4 hours

Version history, a sign that someone else has the document open, then real sign-in.
