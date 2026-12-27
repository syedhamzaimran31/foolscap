# Code review brief

Read-only review of this repo: a lightweight shared document editor. Do not write files. Do not read `.env`. Context is in `docs/ai/01-*` and `02-*`.
Demo sign-in without passwords, last-write-wins titles, and a 7-day signed cookie without refresh tokens are deliberate.

Look for real defects only, in this order:
1. Access control: any route or page that reads or writes a document without the right permission.
2. Lost or misreported edits: `src/hooks/use-autosave.ts`, `save-problem.tsx`, `document-title.tsx`, `saveContent` in `src/lib/documents.ts`.
3. Import and content validation: `src/lib/html-to-content.ts`, `import-file.ts`, `content.ts`.
4. Anything that will break on Vercel with Neon.
5. Accessibility or mobile problems in `src/components`.

For each finding: file and line, exact steps that trigger it, impact, smallest fix. At most 8, most serious first. Say when an area is clean. No style remarks.
