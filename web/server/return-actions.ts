"use server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { attempt, requireRole } from "./access";
import { conditions } from "./choices";
import { getDb, type Tx } from "./db";
import { RuleError, moveReturn } from "./rules";
import { orderItems, products, refunds, returns, shops } from "./schema";

const uuid = z.uuid();
const decision = z.object({ returnId: uuid, approve: z.boolean() });
const inspection = z.object({
  returnId: uuid,
  condition: z.enum(conditions),
  notes: z.string().trim().min(1).max(500),
});
async function lockReturn(tx: Tx, id: string) {
  const [found] = await tx.select().from(returns).where(eq(returns.id, id)).for("update");
  if (!found) throw new RuleError("That return was not found.");
  return found;
}
/** The seller of the item decides. Another seller sees "not found". */
export async function decideReturn(input: z.input<typeof decision>) {
  return attempt(async () => {
    const { returnId, approve } = decision.parse(input);
    const me = await requireRole("Seller");
    await getDb().transaction(async (tx) => {
      const found = await lockReturn(tx, returnId);
      const [line] = await tx
        .select({ ownerId: shops.ownerId })
        .from(orderItems)
        .innerJoin(products, eq(products.id, orderItems.productId))
        .innerJoin(shops, eq(shops.id, products.shopId))
        .where(eq(orderItems.id, found.orderItemId));
      if (line?.ownerId !== me.id) throw new RuleError("That return was not found.");
      // Only a new request is the seller's call. After inspection it is the Administrator's.
      if (found.state !== "Requested") throw new RuleError("This return was already decided.");
      await tx
        .update(returns)
        .set({ state: moveReturn(found.state, approve ? "Approved" : "Rejected") })
        .where(eq(returns.id, returnId));
    });
  });
}
export async function pickUpReturn(returnId: string) {
  return attempt(async () => {
    const id = uuid.parse(returnId);
    const me = await requireRole("Delivery Agent");
    await getDb().transaction(async (tx) => {
      const found = await lockReturn(tx, id);
      await tx
        .update(returns)
        .set({ state: moveReturn(found.state, "Picked Up"), riderId: me.id })
        .where(eq(returns.id, id));
    });
  });
}
export async function inspectReturn(input: z.input<typeof inspection>) {
  return attempt(async () => {
    const { returnId, condition, notes } = inspection.parse(input);
    const me = await requireRole("Warehouse Staff");
    await getDb().transaction(async (tx) => {
      const found = await lockReturn(tx, returnId);
      await tx
        .update(returns)
        .set({
          state: moveReturn(found.state, "Inspected"),
          condition,
          inspectionNotes: notes,
          inspectedBy: me.id,
        })
        .where(eq(returns.id, returnId));
    });
  });
}
/** The amount comes from the order line, never from the browser. */
export async function settleReturn(input: z.input<typeof decision>) {
  return attempt(async () => {
    const { returnId, approve } = decision.parse(input);
    const me = await requireRole("Administrator");
    await getDb().transaction(async (tx) => {
      const found = await lockReturn(tx, returnId);
      if (found.state !== "Inspected")
        throw new RuleError("Warehouse Staff must inspect the item first.");
      if (approve) {
        const [line] = await tx
          .select()
          .from(orderItems)
          .where(eq(orderItems.id, found.orderItemId));
        await tx.insert(refunds).values({
          returnId,
          amount: line.unitPrice * line.quantity,
          issuedBy: me.id,
        });
      }
      await tx
        .update(returns)
        .set({ state: moveReturn(found.state, approve ? "Refunded" : "Rejected") })
        .where(eq(returns.id, returnId));
    });
  });
}
