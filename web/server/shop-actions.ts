"use server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { attempt, requireRole } from "./access";
import { getDb } from "./db";
import { RuleError, assertCanList, roles } from "./rules";
import { products, shops, user } from "./schema";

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
  stock: z.number().int().min(0).max(9_999_999),
});
const count = z.object({
  productId: z.string().min(1).max(100),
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
    const { productId, ...values } = listing.parse(input);
    const me = await requireRole("Seller");
    const [shop] = await getDb().select().from(shops).where(eq(shops.ownerId, me.id));
    assertCanList(shop?.state);
    const changed = await getDb()
      .update(products)
      .set(values)
      .where(and(eq(products.id, productId), eq(products.shopId, shop.id)))
      .returning({ id: products.id });
    if (!changed.length) throw new RuleError("That product was not found.");
    revalidatePath("/", "layout");
  });
}
export async function recordCount(input: z.input<typeof count>) {
  return attempt(async () => {
    const { productId, stock } = count.parse(input);
    await requireRole("Warehouse Staff");
    const changed = await getDb()
      .update(products)
      .set({ stock })
      .where(eq(products.id, productId))
      .returning({ id: products.id });
    if (!changed.length) throw new RuleError("That product was not found.");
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
