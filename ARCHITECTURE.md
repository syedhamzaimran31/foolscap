# Architecture note

## What I prioritised

The brief covers a lot of ground, so I picked two things to get right and kept the rest simple.

1. **"Saved" has to be true.** An editor that loses text once is not used again.
2. **Access rules have to hold on the server.** Hiding a button is not access control.

## Shape

One Next.js app on Vercel with a Neon Postgres database.

```
Component > React Query hook > service > Axios client > API route > lib/documents.ts > Prisma > Postgres
```

`src/lib/documents.ts` is the only file that reads or writes documents. Every function takes the acting user's id. Pages and API routes both go through it, so there is one place to check the rules.

## Data

- **User**: three seeded people.
- **Document**: title, content, version, owner. Content is the editor's JSON rather than HTML, so formatting survives exactly and there is no stored HTML to sanitise.
- **DocumentShare**: document, person, and a role of viewer or editor.

## Decisions

**Saving.** Edits are saved 0.8 seconds after typing stops, one request at a time. The status says "Saved" only after the server confirms.

**Two people editing.** Each save names the version it was based on. The version and the permission check are both conditions of the same SQL UPDATE, so two saves cannot both win, and removed access applies to the very next save. The person who loses keeps their text on screen and can save it as a new document. Live merging would need a CRDT and a socket server, which I did not think I could finish well in the time.

**Validating content.** The server rebuilds every document through the same schema the editor uses. Unknown content is rejected, and only http, https and mailto links are kept.

**Import.** Markdown and Word files are converted to HTML and then mapped onto the editor's own node types through an allowlist. Anything the mapper does not know contributes its text and nothing else.

**Download.** The Word file is built in the browser from the same JSON the editor uses. PDF goes through the browser's print window with a print stylesheet, which keeps text selectable without running a headless browser on the server.

**No access means "not found".** A person without access gets a 404, so a link never confirms that a document exists.

**Sign-in.** Choosing a demo person sets a signed, HttpOnly cookie for seven days. The brief allows mocked accounts, and it lets a reviewer switch sides quickly. Real sign-in would replace one route.

**Local database.** `npm run dev:local` and the tests use PGlite, which is Postgres compiled to run inside Node. Reviewers need no account, and the tests run real SQL.

## What I left out

| Left out | Why |
|---|---|
| Live co-editing and cursors | Largest cost, and the version check already prevents silent loss |
| Comments and version history | Useful, but not needed to show the core flow |
| Sign-up and passwords | Adds friction for reviewers and shows little |
| Images and tables | Needs file storage and more editor work |

Titles are last write wins, on purpose. They are short and easy to correct.

## Next 2 to 4 hours

1. Version history. Saves are already numbered, so keeping snapshots is a small step.
2. Show when another person has the document open, to prevent conflicts earlier.
3. Real sign-in with email links, then rate limits on import and save.
