# Task: local database runner, automated tests and HTTP smoke script

Repo: this folder. Do not commit. Do not run npm install. Read `src/lib/*.ts`, `src/app/api/**`, `prisma/*` first.
Only create the files listed here. Do NOT edit anything under `src/` or `prisma/`: another developer is editing `src/` right now.
If you find a bug in `src/lib`, report it with a failing case instead of changing it or weakening a test.
Keep code small and readable. Never read or print `.env`. Never connect to any database except the local PGlite one.

1. `scripts/local-db.mjs`: exports `startLocalDb({ port, dataDir })`. Starts PGlite (`@electric-sql/pglite`, persistent when dataDir is given,
   in memory otherwise) behind `PGLiteSocketServer` (`@electric-sql/pglite-socket`) on 127.0.0.1, allowing several connections. Applies
   `prisma/migrations/*/migration.sql` in order when the "User" table does not exist. Returns `{ url, stop }`.
2. `scripts/dev-local.mjs` (`npm run dev:local`): starts the local db with dataDir `.local-db` (port 5433), runs `prisma/seed.ts` through tsx, then
   starts `next dev` on port `process.env.PORT ?? 3000`. Passes DATABASE_URL, DIRECT_URL, DATABASE_POOL_MAX and a fixed, clearly-labelled dev-only
   SESSION_SECRET to children by environment. Must work on Windows and macOS: spawn `process.execPath` with the JS entry points in node_modules, no shell.
   Clean shutdown on Ctrl+C. Clear message if a port is taken.
3. `tests/global-setup.ts`: in-memory local db on a free port, sets process.env.DATABASE_URL before workers start, tears down afterwards.
4. `tests/documents.test.ts` against the real functions in `src/lib/documents.ts` and that real database:
   - an unrelated user's open, save, rename, share and delete all fail as not_found and leave title, content, version and shares unchanged
   - an editor can save and rename but not share or delete; a viewer can open but not save or rename
   - removing access takes effect on the very next save
   - two saves based on the same version, run concurrently: exactly one wins, the other gets conflict, and stored content is the winner's
   - retrying an identical save with the old version succeeds without raising the version
   - formatting (bold, italic, underline, heading, both list types) survives save and reopen
   - owned and shared lists are separated correctly
5. `tests/content.test.ts`: unknown nodes/marks rejected, `javascript:` links dropped, extra link attributes dropped, deeply nested garbage gives AppError not a crash.
6. `tests/import-file.test.ts`: .md headings/bold/nested lists/links/tables/raw `<script>`; .txt stays literal (`# not a heading`, `<b>`), keeps blank lines;
   unsupported extension, empty, oversized, and non-UTF-8 files rejected with the right code.
7. `tests/session.test.ts`: createToken/verifyToken valid, tampered, expired, malformed.
8. `scripts/smoke.mjs <baseUrl>`: plain fetch against a RUNNING deployment, sending a matching Origin header. Signs in as maya, omar and priya (separate
   cookies), then: create, save formatted content, import a .md, share with omar, omar edits, stale save by maya gives 409, priya gets 404, maya revokes
   and omar gets 404. Reads documents back with `GET /api/documents/:id` (being added now; returns `{ id, title, content, version, access }`).
   Always deletes the documents it created, even on failure. Prints one line per check, exits non-zero on failure. Runs independent sign-ins in parallel.

Done means `npx vitest run` passes (or real bugs are reported), each test under a few seconds. End with a short report of what you ran and any bugs found.

House rule added while the task was running: write no comments in code, of any kind.
