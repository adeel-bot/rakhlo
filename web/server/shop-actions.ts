"use server";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { attempt, requireRole } from "./access";
import { getDb } from "./db";
import { RuleError, assertCanList, roles } from "./rules";
import { duplicateGroup, groupExists, groupName } from "./group-name";
import { groups, products, shops, user } from "./schema";

const application = z.object({
  name: z.string().trim().min(1).max(60),
  sells: z.string().trim().min(1).max(100),
});
const decision = z.object({ shopId: z.uuid(), approve: z.boolean() });
const listing = z.object({
  productId: z.string().min(1).max(100),
  name: z.string().trim().min(1).max(60),
  groupId: z.uuid(),
  price: z.number().int().min(1).max(9_999_999),
  previousStock: z.number().int().nonnegative(),
  stock: z.number().int().min(0).max(9_999_999),
});
const count = z.object({
  productId: z.string().min(1).max(100),
  previousStock: z.number().int().nonnegative(),
  stock: z.number().int().min(0).max(9_999_999),
});
const roleChange = z.object({ userId: z.string().min(1).max(100), role: z.enum(roles) });

export async function applyToSell(input: z.input<typeof application>) {
  return attempt(async () => {
    const values = application.parse(input);
    const me = await requireRole("Customer");
    const added = await getDb()
      .insert(shops)
      .values({ ...values, ownerId: me.id })
      .onConflictDoNothing()
      .returning({ id: shops.id });
    if (!added.length) throw new RuleError("You have already applied.");
  });
}
export async function decideShop(input: z.input<typeof decision>) {
  return attempt(async () => {
    const { shopId, approve } = decision.parse(input);
    const me = await requireRole("Administrator");
    await getDb().transaction(async (tx) => {
      const [shop] = await tx
        .update(shops)
        .set({
          state: approve ? "Approved" : "Rejected",
          decidedBy: me.id,
          decidedAt: new Date(),
        })
        .where(and(eq(shops.id, shopId), eq(shops.state, "Pending")))
        .returning({ ownerId: shops.ownerId });
      if (!shop) throw new RuleError("This application was already decided.");
      // Only a Customer is promoted, so staff keep the role they have.
      if (approve)
        await tx
          .update(user)
          .set({ role: "Seller" })
          .where(and(eq(user.id, shop.ownerId), eq(user.role, "Customer")));
    });
    revalidatePath("/", "layout");
  });
}
export async function updateListing(input: z.input<typeof listing>) {
  return attempt(async () => {
    const { productId, previousStock, ...values } = listing.parse(input);
    const me = await requireRole("Seller");
    const [shop] = await getDb().select().from(shops).where(eq(shops.ownerId, me.id));
    assertCanList(shop?.state);
    const changed = await getDb()
      .update(products)
      .set(values)
      .where(and(eq(products.id, productId), eq(products.shopId, shop.id), eq(products.stock, previousStock)))
      .returning({ id: products.id });
    if (!changed.length) throw new RuleError("Stock changed or the item is unavailable. Reload and check the count.");
    revalidatePath("/", "layout");
  });
}
export async function recordCount(input: z.input<typeof count>) {
  return attempt(async () => {
    const { productId, stock, previousStock } = count.parse(input);
    await requireRole("Warehouse Staff");
    const changed = await getDb()
      .update(products)
      .set({ stock })
      .where(and(eq(products.id, productId), eq(products.stock, previousStock)))
      .returning({ id: products.id });
    if (!changed.length) throw new RuleError("Stock changed or the item is unavailable. Reload and check the count.");
    revalidatePath("/", "layout");
  });
}
export async function changeRole(input: z.input<typeof roleChange>) {
  return attempt(async () => {
    const { userId, role } = roleChange.parse(input);
    const me = await requireRole("Administrator");
    if (userId === me.id) throw new RuleError("You can’t change your own role.");
    const changed = await getDb()
      .update(user)
      .set({ role })
      .where(eq(user.id, userId))
      .returning({ id: user.id });
    if (!changed.length) throw new RuleError("That person was not found.");
  });
}

export async function saveGroup(input: { id?: string; name: string }) {
  return attempt(async () => {
    await requireRole("Administrator");
    const parsed = z.object({ id: z.uuid().optional(), name: groupName }).safeParse(input);
    if (!parsed.success) throw new RuleError("Enter a valid group name of up to 60 characters.");
    const { id, name } = parsed.data;
    await getDb().transaction(async (tx) => {
      // The unique constraint is case-sensitive. Serialize writers even for an empty table.
      await tx.execute(sql`lock table ${groups} in share row exclusive mode`);
      const rows = await tx.select().from(groups);
      if (groupExists(rows, name, id))
        throw new RuleError(duplicateGroup);
      if (id) {
        if (!rows.some((g) => g.id === id)) throw new RuleError("That group was not found.");
        await tx.update(groups).set({ name }).where(eq(groups.id, id));
      } else {
        const position = rows.reduce((last, g) => Math.max(last, g.position), -1) + 1;
        await tx.insert(groups).values({ name, position });
      }
    });
    revalidatePath("/", "layout");
  });
}
