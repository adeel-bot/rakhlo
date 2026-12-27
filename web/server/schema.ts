import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { orderStates, returnStates, roles } from "./rules.ts";

const at = (name: string) => timestamp(name, { withTimezone: true });
const createdAt = () => at("created_at").notNull().defaultNow();
const updatedAt = () =>
  at("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

export const role = pgEnum("role", roles);
export const orderState = pgEnum("order_state", orderStates);
export const returnState = pgEnum("return_state", returnStates);
export const shopState = pgEnum("shop_state", ["Pending", "Approved", "Rejected"]);
export const paymentMethod = pgEnum("payment_method", ["Cash on delivery", "Test card"]);
/** Due: cash not collected. Authorised: card held. Released: nothing was taken. */
export const paymentState = pgEnum("payment_state", [
  "Due",
  "Authorised",
  "Paid",
  "Released",
]);

/* Sign in. Names follow Better Auth. */
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: role("role").notNull().default("Customer"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});
export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    token: text("token").notNull().unique(),
    expiresAt: at("expires_at").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("session_user").on(t.userId)],
);
export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: at("access_token_expires_at"),
    refreshTokenExpiresAt: at("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("account_user").on(t.userId)],
);
export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: at("expires_at").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verification_identifier").on(t.identifier)],
);

/* Catalog. Money is whole rupees. */
export const shops = pgTable("shops", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: text("owner_id")
    .notNull()
    .unique()
    .references(() => user.id),
  name: text("name").notNull(),
  sells: text("sells").notNull(),
  state: shopState("state").notNull().default("Pending"),
  decidedBy: text("decided_by").references(() => user.id),
  decidedAt: at("decided_at"),
  createdAt: createdAt(),
});
export const groups = pgTable("groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  position: integer("position").notNull().default(0),
});
export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    shopId: uuid("shop_id")
      .notNull()
      .references(() => shops.id),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id),
    name: text("name").notNull(),
    material: text("material").notNull(),
    price: integer("price").notNull(),
    stock: integer("stock").notNull(),
    heightMm: integer("height_mm").notNull(),
    image: text("image").notNull(),
    imageWidth: integer("image_width").notNull(),
    imageHeight: integer("image_height").notNull(),
    listed: boolean("listed").notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("products_shop").on(t.shopId),
    index("products_group").on(t.groupId),
    check("products_price", sql`${t.price} > 0`),
    check("products_stock", sql`${t.stock} >= 0`),
  ],
);

/* Orders */
export const addresses = pgTable(
  "addresses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    fullName: text("full_name").notNull(),
    street: text("street").notNull(),
    city: text("city").notNull(),
    phone: text("phone").notNull(),
  },
  (t) => [index("addresses_user").on(t.userId)],
);
export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    number: integer("number").notNull().unique().generatedAlwaysAsIdentity({ startWith: 1001 }),
    customerId: text("customer_id")
      .notNull()
      .references(() => user.id),
    /** Sent by the checkout, so pressing twice makes one order. */
    requestKey: uuid("request_key").notNull(),
    state: orderState("state").notNull().default("Placed"),
    /* The address is copied, so later edits do not change old orders. */
    fullName: text("full_name").notNull(),
    street: text("street").notNull(),
    city: text("city").notNull(),
    phone: text("phone").notNull(),
    deliverySlot: text("delivery_slot").notNull(),
    riderId: text("rider_id").references(() => user.id),
    failedAttempts: integer("failed_attempts").notNull().default(0),
    placedAt: at("placed_at").notNull().defaultNow(),
    /** The 7 return days count from here. */
    acceptedAt: at("accepted_at"),
  },
  (t) => [
    unique("orders_request").on(t.customerId, t.requestKey),
    index("orders_state").on(t.state),
    index("orders_rider").on(t.riderId),
    check("orders_attempts", sql`${t.failedAttempts} between 0 and 2`),
  ],
);
export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id),
    productId: text("product_id")
      .notNull()
      .references(() => products.id),
    name: text("name").notNull(),
    unitPrice: integer("unit_price").notNull(),
    quantity: integer("quantity").notNull(),
    /** Empty until the parcel is opened at the door. */
    kept: boolean("kept"),
  },
  (t) => [
    unique("order_items_product").on(t.orderId, t.productId),
    check("order_items_quantity", sql`${t.quantity} between 1 and 5`),
  ],
);
export const orderEvents = pgTable(
  "order_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id),
    state: orderState("state").notNull(),
    actorId: text("actor_id")
      .notNull()
      .references(() => user.id),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [index("order_events_order").on(t.orderId)],
);
export const payments = pgTable(
  "payments",
  {
    orderId: uuid("order_id")
      .primaryKey()
      .references(() => orders.id),
    method: paymentMethod("method").notNull(),
    state: paymentState("state").notNull(),
    /** The order total until delivery, then what was really taken. */
    amount: integer("amount").notNull(),
    updatedAt: updatedAt(),
  },
  (t) => [check("payments_amount", sql`${t.amount} >= 0`)],
);

/* Returns */
export const returns = pgTable(
  "returns",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    number: integer("number").notNull().unique().generatedAlwaysAsIdentity({ startWith: 501 }),
    /** One return per order line. */
    orderItemId: uuid("order_item_id")
      .notNull()
      .unique()
      .references(() => orderItems.id),
    customerId: text("customer_id")
      .notNull()
      .references(() => user.id),
    reason: text("reason").notNull(),
    photo: text("photo"),
    state: returnState("state").notNull().default("Requested"),
    riderId: text("rider_id").references(() => user.id),
    condition: text("condition"),
    inspectionNotes: text("inspection_notes"),
    inspectedBy: text("inspected_by").references(() => user.id),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("returns_customer").on(t.customerId), index("returns_state").on(t.state)],
);
export const refunds = pgTable(
  "refunds",
  {
    returnId: uuid("return_id")
      .primaryKey()
      .references(() => returns.id),
    amount: integer("amount").notNull(),
    issuedBy: text("issued_by")
      .notNull()
      .references(() => user.id),
    createdAt: createdAt(),
  },
  (t) => [check("refunds_amount", sql`${t.amount} > 0`)],
);
