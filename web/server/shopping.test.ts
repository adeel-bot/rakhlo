import { test } from "node:test";
import assert from "node:assert/strict";
import { addUnkept } from "../components/bag.ts";
import { products } from "../components/catalogue.ts";
import { relatedProducts } from "../components/related-products.ts";

test("adds unkept items once, preserving quantities and skipping items with no stock", () => {
  const bag = { desk: 4, clock: 2 };
  const items = [
    { id: "desk", stock: 1 },
    { id: "keys", stock: 1 },
    { id: "book", stock: 0 },
    { id: "keys", stock: 1 },
    { id: "mug", stock: 6 },
  ];
  const { next, added } = addUnkept(bag, items);
  assert.deepEqual(bag, { desk: 4, clock: 2 });
  assert.deepEqual(next, { desk: 4, clock: 2, keys: 1, mug: 1 });
  assert.equal(added, 2);
  assert.deepEqual(addUnkept(next, items), { next, added: 0 });
});

test("suggests available products in group-first order, wrapping after the current product", () => {
  const current = products.find(({ id }) => id === "watch")!;
  const ids = relatedProducts(products, current).map(({ id }) => id);
  assert.deepEqual(ids, ["phones", "glasses", "trainers", "radio", "speaker"]);
  assert.deepEqual(relatedProducts([current, products[0]], current), [products[0]]);
  assert.deepEqual(relatedProducts([current], current), []);
});
