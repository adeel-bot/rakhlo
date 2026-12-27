"use server";
import { z } from "zod";
import { attempt, requireRole } from "./access";
import { callOrderService, type Receipt } from "./order-service";

const order = z.object({
  /** Made once per checkout, so pressing twice makes one order. */
  requestKey: z.uuid(),
  addressId: z.uuid(),
  deliverySlot: z.enum(["Tomorrow, 9 am to noon", "Tomorrow, 3 to 6 pm"]),
  paymentMethod: z.enum(["Cash on delivery", "Test card"]),
  lines: z
    .array(z.object({ productId: z.string().min(1).max(100), quantity: z.number().int() }))
    .min(1)
    .max(50),
});
const returnRequest = z.object({
  orderItemId: z.uuid(),
  reason: z.enum(["Damaged", "Different from the listing", "Wrong item"]),
});

/** Use case Place Order. The rules and prices are checked in the Java service. */
export async function placeOrder(input: z.input<typeof order>) {
  return attempt<Receipt>(async () => {
    const me = await requireRole();
    return callOrderService("/orders", me.id, order.parse(input));
  });
}
/** Use case Request Return. */
export async function requestReturn(input: z.input<typeof returnRequest>) {
  return attempt<Receipt>(async () => {
    const me = await requireRole();
    return callOrderService("/returns", me.id, returnRequest.parse(input));
  });
}
