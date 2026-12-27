import "server-only";
import { and, asc, count, desc, eq, exists, inArray, isNull, or, type SQL } from "drizzle-orm";
import { getDb } from "./db";
import { groups, orderItems, orders, payments, products, returns, shops, user } from "./schema";
import type { OrderState, ReturnState } from "./rules";

/* What each role has to do. Pages check the role before they call these. */

async function findOrders(where: SQL | undefined, newestFirst = false) {
  const db = getDb();
  const found = await db
    .select()
    .from(orders)
    .innerJoin(payments, eq(payments.orderId, orders.id))
    .where(where)
    .orderBy(newestFirst ? desc(orders.placedAt) : asc(orders.placedAt))
    .limit(100);
  if (!found.length) return [];
  const items = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, found.map((row) => row.orders.id)));
  return found.map(({ orders: o, payments: p }) => ({
    id: o.id,
    number: o.number,
    state: o.state,
    name: o.fullName,
    city: o.city,
    address: `${o.street}, ${o.city}`,
    phone: o.phone,
    slot: o.deliverySlot,
    attempts: o.failedAttempts,
    riderId: o.riderId,
    method: p.method,
    amount: p.amount,
    items: items
      .filter((i) => i.orderId === o.id)
      .map((i) => ({ id: i.id, productId: i.productId, name: i.name, price: i.unitPrice, quantity: i.quantity })),
  }));
}
export type DeskOrder = Awaited<ReturnType<typeof findOrders>>[number];

export const ordersIn = (...states: OrderState[]) => findOrders(inArray(orders.state, states));
export const allOrders = () => findOrders(undefined, true);
export const orderById = async (id: string) => (await findOrders(eq(orders.id, id))).at(0);
export const riderOrders = (riderId: string) =>
  findOrders(and(eq(orders.riderId, riderId), inArray(orders.state, ["With Rider", "At Door"])));
/** Orders with something from this seller. Only the seller's own lines are shown. */
export async function sellerOrders(ownerId: string) {
  const db = getDb();
  const mine = await db
    .select({ id: products.id })
    .from(products)
    .innerJoin(shops, eq(shops.id, products.shopId))
    .where(eq(shops.ownerId, ownerId));
  const ids = mine.map((p) => p.id);
  if (!ids.length) return [];
  const found = await findOrders(
    exists(
      db
        .select()
        .from(orderItems)
        .where(and(eq(orderItems.orderId, orders.id), inArray(orderItems.productId, ids))),
    ),
    true,
  );
  return found.map(({ id, number, state, items }) => ({
    id,
    number,
    state,
    items: items.filter((i) => ids.includes(i.productId)),
  }));
}

export async function returnsIn(states: ReturnState[], only: { ownerId?: string; id?: string } = {}) {
  const rows = await getDb()
    .select({
      id: returns.id,
      number: returns.number,
      state: returns.state,
      reason: returns.reason,
      condition: returns.condition,
      notes: returns.inspectionNotes,
      productId: orderItems.productId,
      name: orderItems.name,
      price: orderItems.unitPrice,
      quantity: orderItems.quantity,
      customer: orders.fullName,
      street: orders.street,
      city: orders.city,
      phone: orders.phone,
    })
    .from(returns)
    .innerJoin(orderItems, eq(orderItems.id, returns.orderItemId))
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .innerJoin(products, eq(products.id, orderItems.productId))
    .innerJoin(shops, eq(shops.id, products.shopId))
    .where(
      and(
        inArray(returns.state, states),
        only.ownerId ? eq(shops.ownerId, only.ownerId) : undefined,
        only.id ? eq(returns.id, only.id) : undefined,
      ),
    )
    .orderBy(desc(eq(returns.state, "Requested")), asc(returns.createdAt))
    .limit(100);
  return rows.map(({ price, quantity, street, city, ...r }) => ({
    ...r,
    quantity,
    amount: price * quantity,
    address: `${street}, ${city}`,
  }));
}
// Client components receive every prop in the page response, even unused fields.
export async function sellerReturns(ownerId: string) {
  const rows = await returnsIn(["Requested", "Approved", "Picked Up", "Inspected", "Refunded", "Rejected"], { ownerId });
  return rows.map(({ id, number, state, productId, name, reason, amount }) => ({
    id, number, state, productId, name, reason, amount,
  }));
}
export type DeskReturn = Awaited<ReturnType<typeof returnsIn>>[number];

export function stockList(ownerId?: string) {
  return getDb()
    .select({
      id: products.id,
      name: products.name,
      group: groups.name,
      price: products.price,
      stock: products.stock,
    })
    .from(products)
    .innerJoin(shops, eq(shops.id, products.shopId))
    .innerJoin(groups, eq(groups.id, products.groupId))
    .where(ownerId ? eq(shops.ownerId, ownerId) : undefined)
    .orderBy(groups.position, products.name);
}
export type StockRow = Awaited<ReturnType<typeof stockList>>[number];

export const shopOf = async (ownerId: string) =>
  (await getDb().select().from(shops).where(eq(shops.ownerId, ownerId))).at(0);
export const waitingShops = () =>
  getDb()
    .select({ id: shops.id, name: shops.name, sells: shops.sells, owner: user.name })
    .from(shops)
    .innerJoin(user, eq(user.id, shops.ownerId))
    .where(eq(shops.state, "Pending"))
    .orderBy(asc(shops.createdAt));
export const people = () =>
  getDb()
    .select({ id: user.id, name: user.name, email: user.email, role: user.role })
    .from(user)
    .orderBy(asc(user.name))
    .limit(200);
export const groupList = () =>
  getDb()
    .select({ id: groups.id, name: groups.name, products: count(products.id) })
    .from(groups)
    .leftJoin(products, and(eq(products.groupId, groups.id), or(eq(products.listed, true), isNull(products.id))))
    .groupBy(groups.id)
    .orderBy(groups.position);
