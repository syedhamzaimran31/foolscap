# Foolscap

A small shared document editor. You can write with rich text, import a file you already have, and share a document with someone who can either edit it or only read it.

- **Live app:** https://foolscap-pi.vercel.app
- **Code on GitHub:** https://github.com/syedhamzaimran31/foolscap
- **What is in this submission:** [SUBMISSION.md](SUBMISSION.md)
- **Design decisions:** [ARCHITECTURE.md](ARCHITECTURE.md)
- **How I used AI:** [AI_WORKFLOW.md](AI_WORKFLOW.md)

## Try sharing in two minutes

There are no passwords. Pick a person on the first screen, and switch at any time from the menu in the top right.

| Person | Email | Starts with |
|---|---|---|
| Maya Chen | maya@example.com | Owns two documents, one shared with Omar. Omar has shared one with Maya |
| Omar Haddad | omar@example.com | Owns one document, shared with Maya. Can edit one of Maya's |
| Priya Nair | priya@example.com | No access to anything yet |

1. Continue as **Maya** and open "Onboarding launch plan".
2. Select **Share**, choose Priya, set access to **Can view**, and share.
3. Switch to **Priya**. The document is under "Shared with you", and it is read only.
4. Switch back to Maya, change Priya to **Can edit** or remove Priya, then check again.

To see conflict handling, open the same document as Maya in one browser and Omar in another. Edit in both. The second person to save is told, and can keep their text as a new document.

## Run it locally

You need Node 22.12 or newer. You do not need a database, an account or an `.env` file.

```
npm install
npm run dev:local
```

Open http://127.0.0.1:3000. This starts a real Postgres engine (PGlite) inside Node, creates the tables, adds the demo people and starts the app. Data is kept in `.local-db`. Delete that folder to start again.

### Using a hosted Postgres instead

1. Copy `.env.example` to `.env` and fill it in. `DATABASE_URL` is the pooled connection, `DIRECT_URL` is the direct one, and `SESSION_SECRET` is at least 32 random characters.
2. `npm run db:migrate`
3. `npm run db:seed`
4. `npm run dev`

## Checks

| Command | What it does |
|---|---|
| `npm test` | Tests access rules, saving, import and sessions against a real in-memory Postgres |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint, with no warnings allowed |
| `npm run smoke -- https://your-url` | Signs in as all three people on a running app, checks the main flow, and deletes what it created. Add `--keep` to delete nothing |

## Editing and downloads

- Text styles, font, size, colour, highlight, bold, italic, underline, strikethrough and links, which open in a new tab when clicked
- Bulleted and numbered lists with indenting, alignment, quotes, clear formatting, undo and redo
- **Download** saves a Word file. For a PDF it opens the browser's print window, where you choose "Save as PDF". Viewers can download too.

## File import

Supported: **.txt**, **.md** and **.docx**, up to 1 MB. Each file becomes a new document that you own.

- Headings, bold, italic, underline, strikethrough, links, lists, quotes and code are kept where the format has them.
- Heading levels 4 to 6 become level 3.
- Images are left out. A table row becomes one line of text.
- A .txt file is taken literally, so `# hello` stays as typed.

## Left out on purpose

Live co-editing, comments, version history, real sign-in, and images and tables. I put the time into saving that can be trusted and access rules that hold. The [architecture note](ARCHITECTURE.md) gives the reason for each.

## Known limits

- Edits by two people are not merged live. See the architecture note.
- Import does not read fonts, sizes, colours or alignment from Word files.
- The demo accounts are open to anyone with the link, so do not put anything private in the live app.
