import { test } from "node:test";
import assert from "node:assert/strict";
import { pakistanDay, startOfDay, tally, type SalesLine } from "./tally.ts";

const line = (productId: string, ending: SalesLine["ending"], amount: number, quantity = 1, period = "2026-12-27") => ({
  period,
  productId,
  ending,
  amount,
  quantity,
});

test("only kept items are sales, and the parts add up to everything ordered", () => {
  const result = tally([
    line("lamp", "kept", 18500),
    line("vase", "back", 12000, 2),
    line("lamp", "refunded", 18500),
    line("mug", "cancelled", 1650),
    line("mug", "onTheWay", 3300, 2),
    line("mug", "kept", 1650, 1, "2026-12-26"),
  ]);
  assert.deepEqual(result.parts, { kept: 20150, refunded: 18500, back: 12000, cancelled: 1650, onTheWay: 3300 });
  assert.equal(result.ordered, 55600);
  assert.deepEqual([...result.periods], [["2026-12-27", 18500], ["2026-12-26", 1650]]);
  assert.deepEqual(result.products, [
    { id: "lamp", sold: 1, back: 1, amount: 18500 },
    { id: "mug", sold: 1, back: 0, amount: 1650 },
    { id: "vase", sold: 0, back: 2, amount: 0 },
  ]);
});
test("no orders gives zeros", () => {
  const result = tally([]);
  assert.equal(result.ordered, 0);
  assert.deepEqual(result.products, []);
});
test("a day starts at midnight in Pakistan", () => {
  assert.equal(pakistanDay(new Date("2026-12-27T18:59:59Z")), "2026-12-27");
  assert.equal(pakistanDay(new Date("2026-12-27T19:00:00Z")), "2026-12-28");
  assert.equal(pakistanDay(new Date("2027-01-01T10:00:00Z"), 1), "2026-12-31");
  assert.equal(startOfDay("2026-12-28").toISOString(), "2026-12-27T19:00:00.000Z");
});

test("43 five-piece sales at the listing limit exceed a 32-bit total", () => {
  const amount = 43 * 5 * 9_999_999;
  const result = tally([line("lamp", "kept", amount, 215)]);
  assert.equal(result.parts.kept, 2_149_999_785);
  assert.equal(result.products[0].amount, result.ordered);
});
