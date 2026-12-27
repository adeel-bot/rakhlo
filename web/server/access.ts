import "server-only";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { getAuth } from "./auth";
import { getDb } from "./db";
import { RuleError, type Role } from "./rules";
import { user } from "./schema";

/**
 * Who is asking. The role is read from the database each time, so taking a
 * role away works at once and not only after the next sign in.
 */
export async function requireRole(...allowed: Role[]) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) throw new RuleError("Sign in first.");
  const [person] = await getDb()
    .select({ id: user.id, name: user.name, role: user.role })
    .from(user)
    .where(eq(user.id, session.user.id));
  if (!person || (allowed.length && !allowed.includes(person.role)))
    throw new RuleError("You don’t have access to this.");
  return person;
}

export type Result<T = void> =
  | { ok: true; value: T }
  | { ok: false; message: string };
/** Broken rules are explained. Anything else stays in the server log. */
export async function attempt<T = void>(work: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, value: await work() };
  } catch (error) {
    if (error instanceof RuleError) return { ok: false, message: error.message };
    console.error("Action failed:", error instanceof Error ? error.name : "unknown");
    return { ok: false, message: "That didn’t work. Please try again." };
  }
}
