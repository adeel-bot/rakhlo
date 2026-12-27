import "server-only";
import { z } from "zod";
import { RuleError } from "./rules";

const receipt = z.object({ id: z.uuid(), number: z.number().int() });
export type Receipt = z.infer<typeof receipt>;

/** Calls the Java service. The browser never sees its address or token. */
export async function callOrderService(path: "/orders" | "/returns", userId: string, body: unknown) {
  const base = process.env.ORDER_SERVICE_URL;
  const token = process.env.ORDER_SERVICE_TOKEN;
  if (!base || !token) throw new Error("The order service is not set up.");
  const response = await fetch(new URL(path, base), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
      "X-User-Id": userId,
    },
    body: JSON.stringify(body),
    cache: "no-store",
    // Online, the service sleeps when nobody orders and needs a moment to wake up.
    signal: AbortSignal.timeout(25_000),
  });
  const answer: unknown = await response.json();
  // 422 is a broken business rule, and its message is written for the customer.
  if (response.status === 422) throw new RuleError(z.object({ message: z.string() }).parse(answer).message);
  if (!response.ok) throw new Error("The order service answered " + response.status);
  return receipt.parse(answer);
}
