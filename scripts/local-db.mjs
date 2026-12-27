import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

export async function startLocalDb({ port = 0, dataDir } = {}) {
  const db = await PGlite.create(dataDir);
  const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 12 });
  try {
    const { rows } = await db.query(`SELECT to_regclass('public."User"') AS users`);
    if (!rows[0].users) {
      const root = new URL("../prisma/migrations/", import.meta.url);
      const entries = await readdir(root, { withFileTypes: true });
      const dirs = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
      await db.transaction(async (tx) => {
        for (const dir of dirs) {
          await tx.exec(await readFile(new URL(`${dir}/migration.sql`, root), "utf8"));
        }
      });
    }
    await server.start();
  } catch (error) {
    await db.close();
    throw error;
  }
  return {
    url: `postgresql://postgres:postgres@${server.getServerConn()}/postgres`,
    async stop() {
      try {
        await server.stop();
      } finally {
        await db.close();
      }
    },
  };
}
