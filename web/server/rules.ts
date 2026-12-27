/**
 * Business rules for the use cases that live in Next.js.
 * Rules 1, 2, 3 and 7 belong to Place Order and Request Return in the Java
 * order service. No imports here, so the rules can be tested on their own.
 */
export const roles = [
  "Customer",
  "Seller",
  "Warehouse Staff",
  "Delivery Agent",
  "Administrator",
] as const;
export type Role = (typeof roles)[number];

export const orderStates = [
  "Placed",
  "Packed",
  "With Rider",
  "At Door",
  "Accepted",
  "Partly Accepted",
  "Refused",
  "Cancelled",
] as const;
export type OrderState = (typeof orderStates)[number];

export const returnStates = [
  "Requested",
  "Approved",
  "Picked Up",
  "Inspected",
  "Refunded",
  "Rejected",
] as const;
export type ReturnState = (typeof returnStates)[number];

/** A broken rule. The message is safe to show to the user. */
export class RuleError extends Error {}

const orderMoves: Record<OrderState, readonly OrderState[]> = {
  Placed: ["Packed", "Cancelled"],
  Packed: ["With Rider"],
  "With Rider": ["At Door", "Cancelled"],
  "At Door": ["Accepted", "Partly Accepted", "Refused"],
  Accepted: [],
  "Partly Accepted": [],
  Refused: [],
  Cancelled: [],
};
const returnMoves: Record<ReturnState, readonly ReturnState[]> = {
  Requested: ["Approved", "Rejected"],
  Approved: ["Picked Up"],
  "Picked Up": ["Inspected"],
  Inspected: ["Refunded", "Rejected"],
  Refunded: [],
  Rejected: [],
};
export function moveOrder(from: OrderState, to: OrderState) {
  if (from === to) throw new RuleError(`This order is already ${to}.`);
  if (!orderMoves[from].includes(to))
    throw new RuleError(`An order that is ${from} cannot become ${to}.`);
  return to;
}
/** Rule 8 is in this table: only an Inspected return can be Refunded. */
export function moveReturn(from: ReturnState, to: ReturnState) {
  if (from === to) throw new RuleError(`This return is already ${to}.`);
  if (!returnMoves[from].includes(to))
    throw new RuleError(`A return that is ${from} cannot become ${to}.`);
  return to;
}

/** Rule 4: a customer can cancel only before the order is Packed. */
export function cancelByCustomer(state: OrderState) {
  if (state !== "Placed")
    throw new RuleError("This order is already packed, so it can’t be cancelled.");
  return moveOrder(state, "Cancelled");
}

export type CheckedItem = { id: string; unitPrice: number; quantity: number };
/** Rules 5 and 6: pay only for kept items, after every item was checked. */
export function settleDelivery(
  state: OrderState,
  items: readonly CheckedItem[],
  keptIds: readonly string[],
  checkedIds: readonly string[],
) {
  const checked = new Set(checkedIds);
  const kept = new Set(keptIds);
  const known = new Set(items.map((item) => item.id));
  if (
    !items.length ||
    checkedIds.length !== checked.size ||
    checked.size !== known.size ||
    [...known].some((id) => !checked.has(id))
  )
    throw new RuleError("Check every item before finishing the delivery.");
  if ([...kept].some((id) => !known.has(id)))
    throw new RuleError("That item is not in this order.");
  const due = items
    .filter((item) => kept.has(item.id))
    .reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const next: OrderState =
    kept.size === known.size
      ? "Accepted"
      : kept.size
        ? "Partly Accepted"
        : "Refused";
  return { state: moveOrder(state, next), due };
}

export const maxAttempts = 2;
/** Rule 9: the second failed attempt cancels the order. */
export function failDelivery(state: OrderState, attemptsSoFar: number, expected = attemptsSoFar) {
  if (attemptsSoFar !== expected)
    throw new RuleError("An attempt was already recorded. Reload before trying again.");
  if (state !== "With Rider")
    throw new RuleError("Only an order with the rider can have a failed attempt.");
  const attempts = attemptsSoFar + 1;
  return {
    attempts,
    state: attempts >= maxAttempts ? moveOrder(state, "Cancelled") : state,
  };
}

/** Rule 10: only an approved seller can list products. */
export function assertCanList(shopState: string | undefined) {
  if (shopState !== "Approved")
    throw new RuleError("An Administrator must approve your shop first.");
}
