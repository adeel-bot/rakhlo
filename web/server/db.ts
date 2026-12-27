import "server-only";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");
  return drizzle(url, { schema });
}
let db: ReturnType<typeof connect> | undefined;
/** Connects on first use, so the sample pages run without a database. */
export const getDb = () => (db ??= connect());
export type Tx = Parameters<Parameters<ReturnType<typeof connect>["transaction"]>[0]>[0];
