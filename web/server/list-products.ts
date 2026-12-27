import "server-only";
import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { products as samples } from "../components/catalogue";
import { getDb } from "./db";
import { groups, products, shops } from "./schema";
import { isLive, listed, productFields } from "./catalogue";
import { escapeLike, pageOf, samplePage, words, type ProductQuery } from "./product-query";

export async function listProducts(query: ProductQuery) {
  if (!isLive()) return samplePage(query);
  const { search, group, sort, page, pageSize } = query;
  const where = and(
    listed,
    group ? eq(groups.name, group) : undefined,
    ...words(search).map(word => {
      const pattern = "%" + escapeLike(word) + "%";
      return or(ilike(products.name, pattern), ilike(products.material, pattern),
        ilike(groups.name, pattern));
    }),
  );
  // Retain the shopkeeper's order for the original photos, then new listings by name.
  const position = sql`array_position(array[${sql.join(samples.map(p => sql`${p.id}`), sql`, `)}]::text[], ${products.id}::text)`;
  const price = sort === "price-desc" ? desc(products.price) : products.price;
  const db = getDb();
  const [items, [summary]] = await Promise.all([
    db.select(productFields).from(products)
      .innerJoin(groups, eq(groups.id, products.groupId))
      .innerJoin(shops, eq(shops.id, products.shopId))
      .where(where)
      .orderBy(...(sort === "shelf" ? [] : [price]), groups.position, groups.name,
        position, products.name, products.id)
      .limit(pageSize).offset((page - 1) * pageSize),
    db.select({ total: count() }).from(products)
      .innerJoin(groups, eq(groups.id, products.groupId))
      .innerJoin(shops, eq(shops.id, products.shopId))
      .where(where),
  ]);
  return pageOf(items.map(({ heightMm, ...p }) => ({ ...p, cm: heightMm / 10 })),
    summary.total, query);
}
