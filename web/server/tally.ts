/* The sums behind the Administrator's Sales page. Kept free of the database,
   so they can be tested on their own. */

/** Every ordered item ends up in exactly one of these. */
export const endings = ["kept", "refunded", "back", "cancelled", "onTheWay"] as const;
export type Ending = (typeof endings)[number];
export type SalesLine = {
  period: string;
  productId: string;
  ending: Ending;
  amount: number;
  quantity: number;
};

export function tally(lines: readonly SalesLine[]) {
  const parts = Object.fromEntries(endings.map((e) => [e, 0])) as Record<Ending, number>;
  const periods = new Map<string, number>();
  const products = new Map<string, { sold: number; back: number; amount: number }>();
  for (const { period, productId, ending, amount, quantity } of lines) {
    parts[ending] += amount;
    const product = products.get(productId) ?? { sold: 0, back: 0, amount: 0 };
    if (ending === "kept") {
      product.sold += quantity;
      product.amount += amount;
      periods.set(period, (periods.get(period) ?? 0) + amount);
    }
    if (ending === "back" || ending === "refunded") product.back += quantity;
    products.set(productId, product);
  }
  return {
    parts,
    ordered: endings.reduce((sum, e) => sum + parts[e], 0),
    periods,
    products: [...products]
      .map(([id, p]) => ({ id, ...p }))
      .filter((p) => p.sold || p.back)
      .sort((a, b) => b.amount - a.amount || b.back - a.back),
  };
}

const hour = 3_600_000;
/** Pakistan is 5 hours ahead of UTC all year. */
export const pakistanDay = (now: Date, daysBack = 0) =>
  new Date(now.getTime() + 5 * hour - daysBack * 24 * hour).toISOString().slice(0, 10);
export const startOfDay = (day: string) => new Date(day + "T00:00:00+05:00");
