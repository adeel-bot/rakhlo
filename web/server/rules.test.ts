import { test } from "node:test";
import assert from "node:assert/strict";
import {
  RuleError,
  assertCanList,
  cancelByCustomer,
  failDelivery,
  moveOrder,
  moveReturn,
  orderStates,
  returnStates,
  settleDelivery,
} from "./rules.ts";

const items = [
  { id: "lamp", unitPrice: 18500, quantity: 1 },
  { id: "mug", unitPrice: 1650, quantity: 2 },
];
const all = ["lamp", "mug"];

test("rule 4: cancelling works only while Placed", () => {
  assert.equal(cancelByCustomer("Placed"), "Cancelled");
  for (const state of orderStates.filter((s) => s !== "Placed"))
    assert.throws(() => cancelByCustomer(state), RuleError, state);
});
test("rule 5: everything kept is Accepted at the full price", () => {
  assert.deepEqual(settleDelivery("At Door", items, all, all), {
    state: "Accepted",
    due: 21800,
  });
});
test("rule 5: some kept is Partly Accepted and quantity counts", () => {
  assert.deepEqual(settleDelivery("At Door", items, ["mug"], all), {
    state: "Partly Accepted",
    due: 3300,
  });
});
test("rule 5: nothing kept is Refused and free", () => {
  assert.deepEqual(settleDelivery("At Door", items, [], all), {
    state: "Refused",
    due: 0,
  });
});
test("rule 5: every item must be checked, with no unknown items", () => {
  assert.throws(() => settleDelivery("At Door", items, ["lamp"], ["lamp"]), RuleError);
  assert.throws(() => settleDelivery("At Door", items, ["lamp"], ["lamp", "lamp"]), RuleError);
  assert.throws(() => settleDelivery("At Door", items, ["chair"], all), RuleError);
  assert.throws(() => settleDelivery("At Door", items, ["lamp"], [...all, "lamp"]), RuleError);
  assert.throws(() => settleDelivery("At Door", [], [], []), RuleError);
});
test("rule 6: no payment before the door and never twice", () => {
  for (const state of orderStates.filter((s) => s !== "At Door"))
    assert.throws(() => settleDelivery(state, items, all, all), RuleError, state);
});
test("rule 8: only an Inspected return is refunded", () => {
  assert.equal(moveReturn("Inspected", "Refunded"), "Refunded");
  for (const state of returnStates.filter((s) => s !== "Inspected"))
    assert.throws(() => moveReturn(state, "Refunded"), RuleError, state);
});
test("rule 9: first failure keeps the order, second cancels it", () => {
  assert.deepEqual(failDelivery("With Rider", 0), { attempts: 1, state: "With Rider" });
  assert.deepEqual(failDelivery("With Rider", 1), { attempts: 2, state: "Cancelled" });
  assert.throws(() => failDelivery("Placed", 0), RuleError);
  assert.throws(() => failDelivery("With Rider", 1, 0), RuleError);
});
test("rule 10: only approved shops can list", () => {
  assert.doesNotThrow(() => assertCanList("Approved"));
  for (const state of ["Pending", "Rejected", undefined])
    assert.throws(() => assertCanList(state), RuleError);
});
test("an order cannot skip packing or leave a final state", () => {
  assert.throws(() => moveOrder("Placed", "With Rider"), RuleError);
  for (const end of ["Accepted", "Partly Accepted", "Refused", "Cancelled"] as const)
    for (const to of orderStates) assert.throws(() => moveOrder(end, to), RuleError);
});
