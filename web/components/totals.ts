import type { Product } from "./catalogue";
export function totalPrice(
  items: Product[],
  quantities: Record<string, number> = {},
) {
  return items.reduce(
    (sum, item) => sum + item.price * (quantities[item.id] ?? 1),
    0,
  );
}
