import "server-only";
import { cache } from "react";
import { and, eq } from "drizzle-orm";
import { products as samples, groups as sampleGroups, type Product } from "../components/catalogue";
import { getDb } from "./db";
import { groups, products, shops } from "./schema";

/** Without a database the site shows its sample products and screens. */
export const isLive = () => !!process.env.DATABASE_URL;

export const loadGroups = cache(async (): Promise<string[]> => {
  if (!isLive()) return [...sampleGroups];
  const rows = await getDb().select({ name: groups.name }).from(groups)
    .orderBy(groups.position, groups.name);
  return rows.map(row => row.name);
});

export const listed = and(eq(products.listed, true), eq(shops.state, "Approved"));
export const productFields = {
  id: products.id,
  name: products.name,
  group: groups.name,
  width: products.imageWidth,
  height: products.imageHeight,
  heightMm: products.heightMm,
  price: products.price,
  stock: products.stock,
  material: products.material,
};

export const loadCatalogue = cache(async (): Promise<Product[]> => {
  if (!isLive()) return samples;
  const rows = await getDb()
    .select(productFields)
    .from(products)
    .innerJoin(groups, eq(groups.id, products.groupId))
    .innerJoin(shops, eq(shops.id, products.shopId))
    // Rule 10: nothing from a shop that is not approved.
    .where(listed)
    .orderBy(groups.position, products.name);
  const place = new Map(samples.map((p, i) => [p.id, i]));
  return rows
    .map(({ heightMm, ...row }) => ({ ...row, cm: heightMm / 10 }))
    .sort((a, b) => (place.get(a.id) ?? 999) - (place.get(b.id) ?? 999));
});
