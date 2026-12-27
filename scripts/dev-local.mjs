import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { devNull } from "node:os";
import { startLocalDb } from "./local-db.mjs";

const port = Number(process.env.PORT ?? 3000);
const dbPort = 5433;
let child;
let stopping = false;

function shutdown() {
  stopping = true;
  child?.kill("SIGTERM");
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

async function checkPort(port) {
  const probe = createServer();
  probe.listen(port, "127.0.0.1");
  await once(probe, "listening");
  probe.close();
  await once(probe, "close");
}

async function run(env, ...args) {
  if (stopping) return;
  child = spawn(process.execPath, args, { env, stdio: "inherit" });
  const [code, signal] = await once(child, "exit");
  child = undefined;
  if (!stopping && code !== 0) throw new Error(`${args[0]} exited with ${signal ?? code}`);
}

async function main() {
  if (port === dbPort) throw new Error("Port 5433 is reserved for PGlite. Choose another PORT.");
  await checkPort(port);
  await checkPort(dbPort);
  if (stopping) return;
  const local = await startLocalDb({ port: dbPort, dataDir: ".local-db" });
  try {
    const env = {
      ...process.env,
      DOTENV_CONFIG_PATH: devNull,
      DATABASE_URL: local.url,
      DIRECT_URL: local.url,
      DATABASE_POOL_MAX: "4",
      SESSION_SECRET: "DEV-ONLY-foolscap-local-session-secret-never-deploy",
    };
    await run(env, "node_modules/tsx/dist/cli.mjs", "prisma/seed.ts");
    await run(env, "node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", "--port", String(port));
  } finally {
    await local.stop();
  }
}

main().catch((error) => {
  console.error(error.code === "EADDRINUSE" ? `Port ${error.port} is already in use.` : error.message);
  process.exitCode = 1;
});
