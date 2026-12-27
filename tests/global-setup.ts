import { startLocalDb } from "../scripts/local-db.mjs";

export default async function setup() {
  const local: { url: string; stop(): Promise<void> } = await startLocalDb({ port: 0 });
  process.env.DATABASE_URL = local.url;
  process.env.DIRECT_URL = local.url;
  process.env.DATABASE_POOL_MAX = "4";
  return local.stop;
}
