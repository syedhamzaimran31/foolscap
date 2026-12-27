# Stack review outcome

Reviewer: Codex CLI, model `gpt-6.2-astra`, low reasoning effort, read-only.
Input: `01-stack-review-brief.md`. Verdict: **CONFIRMED WITH CHANGES**.

| Codex suggestion | Decision | Reason |
|---|---|---|
| Keep Next.js, TypeScript, Tailwind, Tiptap JSON, Neon, Prisma, Vitest, Vercel | Accepted | Matches the plan |
| Replace password login with labelled demo sign-ins | Accepted | Mocked auth is allowed, and reviewers switch users in one click |
| Import `.txt` only | Partly rejected | Plain text cannot show formatting surviving an import. All three types were built, with tests for each |
| Viewer role only after the core flow passes with two accounts | Changed | The rule was already in the data model, so it was built alongside editing and tested with it |
| Seed one owned and one shared document | Accepted | Makes sharing visible at first sign-in |
| Serialize autosaves, check and increment the version atomically, keep local text on conflict | Accepted | "Saved" must be true |
| Validate document JSON, same-origin mutation checks, owner-only grants | Accepted | Server-side access rules are the riskiest logic |
| Test the real write path: an unrelated user's save fails and changes nothing | Accepted | The most meaningful single test |
| Deploy a database-backed slice early | Accepted, done later than advised | The hosted database was not ready, so the app was built and tested on local Postgres first |
