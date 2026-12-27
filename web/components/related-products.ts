import type { Product } from "./catalogue";

export function relatedProducts(catalogue: Product[], current: Product) {
  const start = catalogue.findIndex(({ id }) => id === current.id) + 1;
  const inOrder = [...catalogue.slice(start), ...catalogue.slice(0, start)];
  const available = inOrder.filter(({ id, stock }) => id !== current.id && stock > 0);
  const shown = [
    ...available.filter(({ group }) => group === current.group),
    ...available.filter(({ group }) => group !== current.group),
  ].slice(0, 5);
  // The first one gets the big tile, where a flat thing such as a pen looks lost.
  const big = shown.find(({ width, height }) => height > width / 2) ?? shown[0];
  return [...shown.filter((item) => item === big), ...shown.filter((item) => item !== big)];
}
