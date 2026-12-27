"use server";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { failures } from "./choices";
import { attempt, requireRole } from "./access";
import { getDb, type Tx } from "./db";
import {
  RuleError,
  cancelByCustomer,
  failDelivery,
  moveOrder,
  settleDelivery,
  type OrderState,
} from "./rules";
import { orderEvents, orderItems, orders, payments, products } from "./schema";

const uuid = z.uuid();
const failure = z.object({
  orderId: uuid,
  attempts: z.number().int().min(0).max(1),
  reason: z.enum(failures),
});
const delivery = z.object({
  orderId: uuid,
  items: z.array(z.object({ id: uuid, kept: z.boolean() })).min(1).max(50),
});

/** Locks the order, so two people cannot change it at the same moment. */
async function lockOrder(tx: Tx, id: string) {
  const [order] = await tx.select().from(orders).where(eq(orders.id, id)).for("update");
  if (!order) throw new RuleError("That order was not found.");
  return order;
}
async function lockRiderOrder(tx: Tx, id: string, riderId: string) {
  const order = await lockOrder(tx, id);
  if (order.riderId !== riderId) throw new RuleError("That order was not found.");
  return order;
}
async function save(
  tx: Tx,
  orderId: string,
  state: OrderState,
  actorId: string,
  change: Partial<typeof orders.$inferInsert> = {},
  note?: string,
) {
  await tx.update(orders).set({ ...change, state }).where(eq(orders.id, orderId));
  await tx.insert(orderEvents).values({ orderId, state, actorId, note });
}
/** An unopened parcel goes back on the shelf and nothing is charged. */
async function undoOrder(tx: Tx, orderId: string) {
  const items = await tx
    .select({ productId: orderItems.productId, quantity: orderItems.quantity })
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId))
    .orderBy(orderItems.productId);
  for (const item of items)
    await tx
      .update(products)
      .set({ stock: sql`${products.stock} + ${item.quantity}` })
      .where(eq(products.id, item.productId));
  await tx.update(payments).set({ state: "Released", amount: 0 }).where(eq(payments.orderId, orderId));
}

export async function cancelOrder(orderId: string) {
  return attempt(async () => {
    const id = uuid.parse(orderId);
    const me = await requireRole();
    await getDb().transaction(async (tx) => {
      const order = await lockOrder(tx, id);
      if (order.customerId !== me.id) throw new RuleError("That order was not found.");
      await save(tx, id, cancelByCustomer(order.state), me.id);
      await undoOrder(tx, id);
    });
    revalidatePath("/", "layout");
  });
}
export async function packOrder(orderId: string) {
  return attempt(async () => {
    const id = uuid.parse(orderId);
    const me = await requireRole("Warehouse Staff");
    await getDb().transaction(async (tx) => {
      const order = await lockOrder(tx, id);
      await save(tx, id, moveOrder(order.state, "Packed"), me.id);
    });
  });
}
export async function takeOrder(orderId: string) {
  return attempt(async () => {
    const id = uuid.parse(orderId);
    const me = await requireRole("Delivery Agent");
    await getDb().transaction(async (tx) => {
      const order = await lockOrder(tx, id);
      await save(tx, id, moveOrder(order.state, "With Rider"), me.id, { riderId: me.id });
    });
  });
}
export async function arriveAtDoor(orderId: string) {
  return attempt(async () => {
    const id = uuid.parse(orderId);
    const me = await requireRole("Delivery Agent");
    await getDb().transaction(async (tx) => {
      const order = await lockRiderOrder(tx, id, me.id);
      await save(tx, id, moveOrder(order.state, "At Door"), me.id);
    });
  });
}
export async function recordFailedAttempt(input: z.input<typeof failure>) {
  return attempt(async () => {
    const { orderId, attempts, reason } = failure.parse(input);
    const me = await requireRole("Delivery Agent");
    await getDb().transaction(async (tx) => {
      const order = await lockRiderOrder(tx, orderId, me.id);
      const next = failDelivery(order.state, order.failedAttempts, attempts);
      await save(tx, orderId, next.state, me.id, { failedAttempts: next.attempts }, reason);
      if (next.state === "Cancelled") await undoOrder(tx, orderId);
    });
    revalidatePath("/", "layout");
  });
}
/**
 * Finishes a delivery after the customer checked every item. Items sent back
 * are not put on the shelf here: they may be damaged, so Warehouse Staff
 * check and count them.
 */
export async function finishDelivery(input: z.input<typeof delivery>) {
  return attempt(async () => {
    const { orderId, items: checks } = delivery.parse(input);
    const me = await requireRole("Delivery Agent");
    await getDb().transaction(async (tx) => {
      const order = await lockRiderOrder(tx, orderId, me.id);
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
      const { state, due } = settleDelivery(
        order.state,
        items,
        checks.filter((c) => c.kept).map((c) => c.id),
        checks.map((c) => c.id),
      );
      for (const { id, kept } of checks)
        await tx
          .update(orderItems)
          .set({ kept })
          .where(and(eq(orderItems.id, id), eq(orderItems.orderId, orderId)));
      await tx
        .update(payments)
        .set({ state: due ? "Paid" : "Released", amount: due })
        .where(eq(payments.orderId, orderId));
      await save(tx, orderId, state, me.id, {
        acceptedAt: state === "Refused" ? null : new Date(),
      });
    });
  });
}
