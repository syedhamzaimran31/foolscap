import "dotenv/config";
import { normalizeContent } from "../src/lib/content";
import { db } from "../src/lib/db";
import { htmlToContent } from "../src/lib/html-to-content";
import type { Prisma } from "../src/generated/prisma/client";


const users = [
  { id: "maya", name: "Maya Chen", email: "maya@example.com" },
  { id: "omar", name: "Omar Haddad", email: "omar@example.com" },
  { id: "priya", name: "Priya Nair", email: "priya@example.com" },
];

const documents = [
  {
    id: "seed-launch-plan",
    ownerId: "maya",
    title: "Onboarding launch plan",
    sharedWith: "omar",
    html: `<h1>Onboarding launch plan</h1>
<p>We are replacing the welcome checklist with a <strong>guided first week</strong>. This page tracks what has to be true before we switch it on.</p>
<h2>Before launch</h2>
<ol><li>Support has read the new help articles</li><li>The old checklist still opens for people who are halfway through</li><li>Sign-up numbers from the last four weeks are saved for comparison</li></ol>
<h2>Open questions</h2>
<ul><li>Do invited teammates see the <em>same</em> first week?</li><li>Who answers replies to the day three email?</li></ul>`,
  },
  {
    id: "seed-interview-notes",
    ownerId: "omar",
    title: "Customer interview notes",
    sharedWith: "maya",
    html: `<h1>Customer interview notes</h1>
<p>Three calls with operations leads. Names removed.</p>
<h2>What came up every time</h2>
<ul><li>They keep <strong>two copies</strong> of the same document because they do not trust sharing settings</li><li>They want to know a change was saved without looking for it</li></ul>
<blockquote><p>I email myself the final version. Then I know which one it is.</p></blockquote>`,
  },
  {
    id: "seed-private-notes",
    ownerId: "maya",
    title: "Notes for my one-to-one",
    html: `<p>Private to Maya. Nobody else can open this document, even with its link.</p>`,
  },
];

async function main() {
  for (const user of users) await db().user.upsert({ where: { id: user.id }, create: user, update: {} });
  for (const { html, sharedWith, ...doc } of documents) {
    if (await db().document.findUnique({ where: { id: doc.id } })) continue;
    await db().document.create({
      data: {
        ...doc,
        content: normalizeContent(htmlToContent(html)) as Prisma.InputJsonValue,
        ...(sharedWith && { shares: { create: { userId: sharedWith, role: "EDITOR" as const } } }),
      },
    });
  }
  console.log("Seeded demo people and documents.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db().$disconnect());
