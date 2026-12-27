import { test } from "node:test";
import assert from "node:assert/strict";
import { escapeLike, productQuery, samplePage } from "./product-query.ts";

test("reject malformed pages, unsupported sorts and oversized searches", () => {
  for (const query of [{ page: "0" }, { page: "1.5" }, { page: "1e2" },
    { pageSize: "101" }, { pageSize: "" }, { sort: "price" }, { search: "x".repeat(201) }])
    assert.equal(productQuery.safeParse(query).success, false);
  assert.equal(productQuery.parse({ pageSize: "100" }).pageSize, 100);
});

test("literal LIKE characters, including the escape character", () => {
  assert.equal(escapeLike("50%_\\off"), "50\\%\\_\\\\off");
  for (const search of ["%", "_", "\\"])
    assert.equal(samplePage(productQuery.parse({ search })).total, 0);
});

test("all words may match different fields, with an independent group filter", () => {
  const search = "  HOME  steel DOMe ";
  const result = samplePage(productQuery.parse({ search }));
  assert.deepEqual(result.items.map(p => p.id), ["lamp"]);
  assert.equal(samplePage(productQuery.parse({ search, group: "Kitchen" })).total, 0);
  assert.equal(samplePage(productQuery.parse({ group: "Vacant" })).totalPages, 0);
});

test("filtered count and stable price order survive pagination", () => {
  for (const sort of ["price-asc", "price-desc"]) {
    const query = productQuery.parse({ group: "Kitchen", sort, pageSize: "2" });
    const first = samplePage(query);
    assert.equal(first.total, 4);
    assert.equal(first.totalPages, 2);
    const items = first.items.concat(samplePage({ ...query, page: 2 }).items);
    assert.equal(new Set(items.map(p => p.id)).size, 4);
    const prices = items.map(p => p.price);
    assert.deepEqual(prices, [...prices].sort((a,b) => sort === "price-asc" ? a-b : b-a));
    assert.deepEqual(samplePage({ ...query, page: 3 }).items, []);
  }
});
