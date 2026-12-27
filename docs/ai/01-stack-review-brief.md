# Stack and scope review brief

You are reviewing a plan, not implementing it. Do not write files. Do not commit. No code exists yet.

## Context

Timed take-home for an "AI-Native Full Stack Product Engineer" role. About 225 minutes remained when this was written; the portal auto-submits at zero. That budget must also cover docs, deployment, a 3-5 minute video and a Google Drive upload. The candidate prefers Next.js. Development is on Windows 11, Node 24, npm 11.

## Requirements from the assignment

Build a lightweight collaborative document editor inspired by Google Docs. Ship the strongest working version in the timebox, with sound product judgment.

1. Documents: create, rename, edit in browser, save, reopen. Rich text: bold, italic, underline, headings or text sizes, bulleted or numbered lists. Editing must feel usable and coherent.
2. File upload: at least one product-relevant flow (for example turn .txt/.md/.docx into a new editable document). State supported types in UI and README.
3. Sharing: a document owner, a way to grant another user access, visible distinction between owned and shared documents. Seeded accounts or mocked auth are allowed.
4. Persistence: documents survive refresh, formatting preserved, shared access demonstrable.
5. Quality: setup instructions, a working public deployment, validation and error handling, at least one meaningful automated test, a short architecture note.

Also required: AI workflow note, SUBMISSION.md, test credentials, video URL text file. Reviewers must not have to pay for anything.

Evaluated on: coherent product slice, full stack execution, editing quality, upload and sharing behaviour, deployment judgment, code clarity, prioritisation, communication, mature AI use.

Optional stretch, one small item only: realtime indicators, comments, version history, export to PDF/Markdown, role-based sharing.

## Proposed stack

- Next.js App Router, TypeScript, Tailwind
- Tiptap editor, content stored as JSON in Postgres
- Neon Postgres (free tier) with Prisma
- Seeded users, password login, signed httpOnly session cookie
- Import .txt, .md, .docx into a new document (mammoth for docx, a Markdown parser for md), parsed on the server, small size cap
- Vitest, focused on access rules
- Vercel for deployment

## Proposed scope

- All core requirements, with debounced autosave and a visible save status
- Every permission check enforced on the server
- One stretch item: viewer and editor roles
- Concurrent edits: a version number on each document; a stale save is rejected and the user is warned, never silently overwritten
- Deliberately skipped: realtime co-editing, comments, version history, public signup

## What to answer

Be direct and critical. Keep it under 600 words.

1. Verdict on each stack choice: KEEP or CHANGE, with a one-line reason.
2. Specific compatibility or deployment traps with current versions of these tools (Next.js, Prisma on Vercel with Neon, Tiptap SSR, upload limits, Windows).
3. Is the scope right for the time? What would you cut or add?
4. The top 3 risks to a reviewer's first five minutes with the live app.
5. Security points that must not be missed.
6. Final line, exactly one of: `CONFIRMED`, `CONFIRMED WITH CHANGES`, `NEEDS RE-CHECK`.

Say which claims you are unsure of rather than guessing.
