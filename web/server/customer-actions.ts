"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { payments, reasons, slots } from "./choices";
import { attempt, requireRole } from "./access";
import { callOrderService, type Receipt } from "./order-service";

const order = z.object({
  /** Made once per checkout, so pressing twice makes one order. */
  requestKey: z.uuid(),
  addressId: z.uuid(),
  deliverySlot: z.enum(slots),
  paymentMethod: z.enum(payments),
  lines: z
    .array(z.object({ productId: z.string().min(1).max(100), quantity: z.number().int() }))
    .min(1)
    .max(50),
});
const returnRequest = z.object({
  orderItemId: z.uuid(),
  reason: z.enum(reasons),
});

/** Use case Place Order. The rules and prices are checked in the Java service. */
export async function placeOrder(input: z.input<typeof order>) {
  return attempt<Receipt>(async () => {
    const me = await requireRole();
    const receipt = await callOrderService("/orders", me.id, order.parse(input));
    revalidatePath("/", "layout");
    return receipt;
  });
}
/** Use case Request Return. */
export async function requestReturn(input: z.input<typeof returnRequest>) {
  return attempt<Receipt>(async () => {
    const me = await requireRole();
    return callOrderService("/returns", me.id, returnRequest.parse(input));
  });
}
