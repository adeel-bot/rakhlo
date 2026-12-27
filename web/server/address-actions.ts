"use server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { attempt, requireRole } from "./access";
import { getDb } from "./db";
import { RuleError } from "./rules";
import { addresses } from "./schema";

const line = z.string().trim().min(1).max(100);
const address = z.object({
  fullName: line,
  street: line,
  city: line,
  phone: z.string().trim().regex(/^((\+92|0)3\d{9})$/),
});
export async function addAddress(input: z.input<typeof address>) {
  return attempt(async () => {
    const values = address.parse(input);
    const me = await requireRole();
    await getDb().insert(addresses).values({ ...values, userId: me.id });
    revalidatePath("/addresses");
    revalidatePath("/checkout");
  });
}
export async function removeAddress(id: string) {
  return attempt(async () => {
    const addressId = z.uuid().parse(id);
    const me = await requireRole();
    const removed = await getDb()
      .delete(addresses)
      .where(and(eq(addresses.id, addressId), eq(addresses.userId, me.id)))
      .returning({ id: addresses.id });
    if (!removed.length) throw new RuleError("That address was not found.");
    revalidatePath("/addresses");
    revalidatePath("/checkout");
  });
}
