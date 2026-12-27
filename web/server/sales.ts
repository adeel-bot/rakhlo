import "server-only";
import { and, asc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { getDb } from "./db";
import { groups, orderItems, orders, products, refunds, returns, shops } from "./schema";
import { pakistanDay, startOfDay, tally, type Ending } from "./tally";

/* The Administrator's numbers. Pages check the role before they call these. */

const value = sql`sum(${orderItems.unitPrice} * ${orderItems.quantity})`.mapWith(Number);
const pieces = sql<number>`sum(${orderItems.quantity})::int`;

/** Orders placed from one day up to another, split by how each item ended. */
async function linesBetween(from: Date | null, to: Date | null, by: "day" | "month") {
  // Fixed text, never something a visitor typed.
  const format = sql.raw(by === "day" ? "'YYYY-MM-DD'" : "'YYYY-MM'");
  const period = sql<string>`to_char(${orders.placedAt} at time zone 'Asia/Karachi', ${format})`;
  const ending = sql<Ending>`case
    when ${orders.state} = 'Cancelled' then 'cancelled'
    when ${refunds.returnId} is not null then 'refunded'
    when ${orderItems.kept} then 'kept'
    when ${orderItems.kept} = false then 'back'
    else 'onTheWay' end`;
  return getDb()
    .select({ period, productId: orderItems.productId, ending, amount: value, quantity: pieces })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .leftJoin(returns, eq(returns.orderItemId, orderItems.id))
    .leftJoin(refunds, eq(refunds.returnId, returns.id))
    .where(and(from ? gte(orders.placedAt, from) : undefined, to ? lt(orders.placedAt, to) : undefined))
    .groupBy(period, orderItems.productId, ending);
}

export const ranges = { "7": "7 days", "30": "30 days", all: "All time" } as const;
export type Range = keyof typeof ranges;

export async function salesFor(range: Range) {
  const now = new Date();
  const days = range === "all" ? 0 : Number(range);
  const start = days ? startOfDay(pakistanDay(now, days - 1)) : null;
  const [lines, earlier, names, [{ placed }]] = await Promise.all([
    linesBetween(start, null, days ? "day" : "month"),
    days ? linesBetween(startOfDay(pakistanDay(now, days * 2 - 1)), start, "day") : null,
    getDb()
      .select({ id: products.id, name: products.name, shop: shops.name })
      .from(products)
      .innerJoin(shops, eq(shops.id, products.shopId)),
    getDb()
      .select({ placed: sql<number>`count(*)::int` })
      .from(orders)
      .where(start ? gte(orders.placedAt, start) : undefined),
  ]);
  const { parts, ordered, periods, products: sold } = tally(lines);
  const keys = days
    ? Array.from({ length: days }, (_, i) => pakistanDay(now, days - 1 - i))
    : monthsUpTo(pakistanDay(now).slice(0, 7), lines.map((l) => l.period));
  return {
    range,
    orders: placed,
    ordered,
    parts,
    before: earlier && tally(earlier).parts.kept,
    bars: keys.map((key) => ({ key, amount: periods.get(key) ?? 0 })),
    products: sold.flatMap((p) => {
      const known = names.find((n) => n.id === p.id);
      return known ? [{ ...p, name: known.name, shop: known.shop }] : [];
    }),
  };
}
export type Sales = Awaited<ReturnType<typeof salesFor>>;

/** Every month from the first order to now, so a month without sales still shows. */
function monthsUpTo(last: string, found: string[]) {
  const months: string[] = [];
  let month = found.reduce((a, b) => (a < b ? a : b), last);
  while (month <= last) {
    months.push(month);
    const [y, m] = month.split("-").map(Number);
    month = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);
  }
  return months;
}

/** Everything on the shelves, with what open orders hold and what sold lately. */
export async function inventory() {
  const db = getDb();
  const since = startOfDay(pakistanDay(new Date(), 29));
  const [rows, open, recent] = await Promise.all([
    db
      .select({
        id: products.id,
        name: products.name,
        group: groups.name,
        shop: shops.name,
        price: products.price,
        stock: products.stock,
        listed: products.listed,
      })
      .from(products)
      .innerJoin(shops, eq(shops.id, products.shopId))
      .innerJoin(groups, eq(groups.id, products.groupId))
      .orderBy(asc(products.stock), asc(products.name)),
    db
      .select({ id: orderItems.productId, quantity: pieces })
      .from(orderItems)
      .innerJoin(orders, eq(orders.id, orderItems.orderId))
      .where(inArray(orders.state, ["Placed", "Packed", "With Rider", "At Door"]))
      .groupBy(orderItems.productId),
    linesBetween(since, null, "month"),
  ]);
  const sold = tally(recent).products;
  return rows.map((p) => ({
    ...p,
    held: open.find((o) => o.id === p.id)?.quantity ?? 0,
    sold: sold.find((s) => s.id === p.id)?.sold ?? 0,
  }));
}
export type InventoryRow = Awaited<ReturnType<typeof inventory>>[number];
