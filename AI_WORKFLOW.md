# AI workflow note

## Tools

| Tool | Used for |
|---|---|
| Claude Code (Opus 5.6) | Planning, most of the implementation, browser testing, documents |
| Codex CLI (GPT 6.2 Astra, low effort) | An independent review of the stack and scope before any code |
| Codex CLI (GPT 6.3 Astra, low effort) | The first version of the test suite, local database runner and smoke test, then a read-only code review |

I chose the stack and conventions, and set the working rules: Next.js, Axios, React Query, Zustand, React Hook Form, Zod, Prisma and shadcn/ui, with API calls kept out of components.

The briefs given to Codex are in [docs/ai](docs/ai), including the decisions I took on its first review.

## Where it saved the most time

- **Two models with separate jobs.** One wrote the app while the other wrote tests against the real functions. Neither checked its own work.
- **Repetitive layers.** Types, schemas, services and hooks follow a fixed pattern, which suits generation well.
- **Review.** A second model read the finished code looking only for defects, and found problems that passing tests had not shown.

## What was changed or rejected

| AI output | What happened |
|---|---|
| Codex advised importing .txt only | Rejected. Plain text cannot show formatting surviving an import, so .md and .docx are supported too |
| Codex advised one-click demo people instead of passwords | Accepted. It makes sharing much faster to review |
| Installing the latest Prisma packages | Changed. The newest command line tool was version 8 while the client was version 7, so all are pinned to 7.10.1 |
| First version of "Save mine as a new document" | Fixed. If you switched accounts in another tab, it could save one person's private text under the other account. Requests now name the expected person, and the server refuses a mismatch |
| First version of autosave | Fixed. One oversized paste stopped saving for good, even after it was removed |
| First version of renaming | Fixed. Leaving the page straight after a rename could lose it |
| First fixes for two of these | Fixed again. A final review found that a second quick rename, or a toolbar click while a copy was being saved, could still be lost |
| First version of the formatting tools | Fixed. A crafted save could slip unsafe styling past the server's checks, and choosing a font for mixed text could do nothing |
| First version of Word import | Fixed. A small file could unpack to a huge one, and paragraphs in a table cell ran together |

## How it was checked

- **33 automated tests.** The access, saving and sharing tests run real SQL on a Postgres engine, not mocks. The key ones: a person without access cannot read or change anything, and when two saves race, exactly one wins.
- **A smoke test over HTTP** that signs in as all three people on a running app and covers import, sharing, a conflict, view-only access and removal of access.
- **By hand in a browser:** typing and formatting, reload, rename, sharing, a real conflict between two people, and a phone-width layout.
- **Type check, lint and production build** all pass.

## What I would not hand over

What counts as "saved", who can see what, and what to leave out. Those decide whether people can trust the product, so I set them first and used AI to build and challenge them.
