import "server-only";
import { and, asc, desc, eq, exists, inArray } from "drizzle-orm";
import { getDb } from "./db";
import { addresses, orderEvents, orderItems, orders, payments, returns } from "./schema";

const day = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  day: "numeric",
  month: "long",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
export async function myAddresses(userId: string) {
  const rows = await getDb().select().from(addresses).where(eq(addresses.userId, userId));
  return rows.map((a) => ({ id: a.id, label: `${a.fullName}, ${a.street}, ${a.city} · ${a.phone}` }));
}
/** Every query starts from the customer, so nobody can open another person's order. */
export async function myOrders(userId: string, orderId?: string, itemId?: string) {
  const db = getDb();
  const found = await db
    .select()
    .from(orders)
    .innerJoin(payments, eq(payments.orderId, orders.id))
    .where(and(
      eq(orders.customerId, userId),
      orderId ? eq(orders.id, orderId) : undefined,
      itemId ? exists(db.select().from(orderItems)
        .where(and(eq(orderItems.orderId, orders.id), eq(orderItems.id, itemId)))) : undefined,
    ))
    .orderBy(desc(orders.placedAt))
    .limit(50);
  const ids = found.map((row) => row.orders.id);
  if (!ids.length) return [];
  const [items, events] = await Promise.all([
    db
      .select()
      .from(orderItems)
      .leftJoin(returns, eq(returns.orderItemId, orderItems.id))
      .where(inArray(orderItems.orderId, ids)),
    db.select().from(orderEvents).where(inArray(orderEvents.orderId, ids)).orderBy(asc(orderEvents.createdAt)),
  ]);
  return found.map(({ orders: o, payments: p }) => ({
    id: o.id,
    number: o.number,
    state: o.state,
    address: `${o.street}, ${o.city}`,
    slot: o.deliverySlot,
    payment: { method: p.method, state: p.state, amount: p.amount },
    items: items
      .filter((row) => row.order_items.orderId === o.id)
      .map(({ order_items: i, returns: r }) => ({
        id: i.id,
        productId: i.productId,
        name: i.name,
        price: i.unitPrice,
        quantity: i.quantity,
        kept: i.kept,
        returned: r && { number: r.number, state: r.state },
      })),
    events: events
      .filter((e) => e.orderId === o.id)
      .map((e) => ({ id: e.id, state: e.state, note: e.note, at: day.format(e.createdAt) })),
  }));
}
export type MyOrder = Awaited<ReturnType<typeof myOrders>>[number];
