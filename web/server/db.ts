import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");
  const pool = new Pool({ connectionString: url, max: 5 });
  // Neon closes sleeping connections. Without a listener that would stop the whole site.
  pool.on("error", () => console.error("A resting database connection was closed."));
  return drizzle(pool, { schema });
}
let db: ReturnType<typeof connect> | undefined;
/** Connects on first use, so the sample pages run without a database. */
export const getDb = () => (db ??= connect());
export type Tx = Parameters<Parameters<ReturnType<typeof connect>["transaction"]>[0]>[0];
