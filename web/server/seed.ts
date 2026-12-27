/**
 * Puts the 24 starting products on the shelves. Safe to run twice: rows that
 * already exist are left exactly as they are, and nothing is ever deleted.
 */
import { drizzle } from "drizzle-orm/node-postgres";
import { groups as groupNames, products as samples } from "../components/catalogue.ts";
import { groups, products, shops, user } from "./schema.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set.");
const db = drizzle(url);
const owner = "rakhlo-house-shop";
try {
  const added = await db.transaction(async (tx) => {
    await tx
      .insert(user)
      .values({ id: owner, name: "Rakhlo", email: "shop@rakhlo.invalid", role: "Seller" })
      .onConflictDoNothing();
    await tx
      .insert(shops)
      .values({ ownerId: owner, name: "Rakhlo", sells: "Everyday things", state: "Approved" })
      .onConflictDoNothing();
    await tx
      .insert(groups)
      .values(groupNames.map((name, position) => ({ name, position })))
      .onConflictDoNothing();
    const shop = (await tx.select().from(shops)).find((s) => s.ownerId === owner)!;
    const ids = new Map((await tx.select().from(groups)).map((g) => [g.name, g.id]));
    return tx
      .insert(products)
      .values(
        samples.map((p) => ({
          id: p.id,
          shopId: shop.id,
          groupId: ids.get(p.group)!,
          name: p.name,
          material: p.material,
          price: p.price,
          stock: p.stock,
          heightMm: Math.round(p.cm * 10),
          image: "/" + p.id + ".webp",
          imageWidth: p.width,
          imageHeight: p.height,
        })),
      )
      .onConflictDoNothing()
      .returning({ id: products.id });
  });
  console.log(added.length + " products added.");
} finally {
  await db.$client.end();
}
